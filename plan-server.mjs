import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnvFile } from 'node:process';
import { networkInterfaces } from 'node:os';
import { setTimeout as delay } from 'node:timers/promises';

const directory = fileURLToPath(new URL('.', import.meta.url));
try {
  loadEnvFile(join(directory, '.env.local'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const port = Number(process.env.JIANLIAN_PORT || 4173);
const previewAddress = process.env.JIANLIAN_PREVIEW_IP;
const address = process.env.JIANLIAN_HOST || previewAddress || '127.0.0.1';
const apiKey = process.env.DIFY_WORKFLOW_API_KEY;
const workflowUrl = `${(process.env.DIFY_BASE_URL || 'http://localhost:8080/v1').replace(/\/+$/, '')}/workflows/run`;
const workflowTimeoutMs = 18000;
const workflowBudgetMs = 25000;
const localAddresses = Object.values(networkInterfaces())
  .flat()
  .filter((network) => network && network.family === 'IPv4' && !network.internal)
  .map((network) => network.address);
const hosts = new Set(['localhost', '127.0.0.1', ...localAddresses, address]
  .flatMap((host) => [`${host}:${port}`, host]));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const scripts = new Set(['index.html', 'exercise-sample.js', 'training-data.js', 'progression.js', 'agent-bridge.js', 'feature-views.js', 'calendar.js', 'workout.js', 'training-review.js', 'views.js', 'app.js', 'interface.css']);

function sendJson(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(data));
}

function outsideTrainingScope(text) {
  const training = /训练|健身|热身|练[胸背腿肩臀臂腹]|深蹲|卧推|下拉|划船|硬拉|飞鸟|引体|俯卧撑|推举|卷腹|跑步|单车|瑜伽|拉伸|[零一二两三四五六七八九十\d]+\s*组/;
  const unrelated = /坐飞机|机票|航班|火锅|(?:写|起草)[^。]{0,12}(?:邮件|信件)|电影|(?:去|到)(?:哪[里儿]?|什么地方)[^。]{0,8}(?:玩|旅游)|(?:买|选)[^，。]{0,10}(?:手机|电脑)|(?:安排|取消|预约|改期)[^，。]{0,10}会议|数学题|翻译|译成|(?:喝|买)[^，。]{0,10}咖啡/;
  return !training.test(text) && unrelated.test(text);
}

function rejectPlan(response) {
  return sendJson(response, 422, { code: 'SEMANTIC_REJECT', exercises: [], error: '这段文字没有可整理的训练动作，请输入你的训练安排。' });
}

function isSemanticRejection(payload) {
  return payload?.rejected === true || payload?.status === 'rejected'
    || ['SEMANTIC_REJECT', 'OUT_OF_SCOPE'].includes(payload?.code)
    || Array.isArray(payload?.exercises) && payload.exercises.length === 0;
}

async function runWorkflow(text) {
  const deadline = performance.now() + workflowBudgetMs;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const upstream = await fetch(workflowUrl, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs: { text }, response_mode: 'blocking', user: 'jianlian-local' }),
        signal: AbortSignal.timeout(Math.max(1, Math.min(workflowTimeoutMs, Math.floor(deadline - performance.now())))),
      });
      const result = await upstream.json().catch(error => {
        if (!upstream.ok && error instanceof SyntaxError) return null;
        throw error;
      });
      if (attempt || ![502, 503, 504].includes(upstream.status)) return { upstream, result };
    } catch (error) {
      if (attempt || !['TimeoutError', 'AbortError', 'TypeError'].includes(error.name)) throw error;
    }
    await delay(250);
  }
}

async function generate(request, response) {
  if (request.headers.origin !== `http://${request.headers.host}` || !request.headers['content-type']?.startsWith('application/json')) {
    return sendJson(response, 403, { error: '请从简炼页面发起请求' });
  }
  let text;
  const maxLength = 2000;
  try {
    const chunks = [];
    let bytes = 0;
    for await (const chunk of request) {
      bytes += chunk.length;
      if (bytes > maxLength * 4 + 1024) return sendJson(response, 413, { error: '请求过长' });
      chunks.push(chunk);
    }
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (typeof body.text === 'string') text = body.text.trim();
    if (!text || text.length > maxLength) throw new Error('Invalid input');
  } catch {
    return sendJson(response, 400, { error: `请输入 1 至 ${maxLength} 字的训练安排。` });
  }
  if (outsideTrainingScope(text)) return rejectPlan(response);
  if (!apiKey) return sendJson(response, 503, { code: 'NOT_CONFIGURED', error: '云端智能整理暂未开启，已为你保留原文，可直接点击下方「用本地规则整理」。' });
  try {
    const { upstream, result } = await runWorkflow(text);
    if (!upstream.ok) {
      const failure = result;
      if (isSemanticRejection(failure)) return rejectPlan(response);
      if (/quota.*exceed|insufficient.*(?:balance|quota)/i.test(failure?.message || '')) {
        return sendJson(response, 502, { code: 'QUOTA_EXCEEDED', error: '智能整理服务额度已达上限，原文已保留，可使用本地规则继续整理。' });
      }
      const errors = {
        401: ['INVALID_KEY', '智能整理服务暂不可用，原文已保留，可改用本地规则整理。'],
        403: ['ACCESS_DENIED', '智能整理服务暂不可用，原文已保留，可改用本地规则整理。'],
        404: ['WORKFLOW_NOT_FOUND', '智能整理服务暂不可用，原文已保留，可改用本地规则整理。'],
        429: ['RATE_LIMITED', '请求较频繁，请稍后重试，或先使用本地规则整理。'],
      };
      const [code, error] = errors[upstream.status] || ['WORKFLOW_REQUEST_FAILED', '智能整理暂时繁忙，原文已保留，请稍后重试或改用本地规则整理。'];
      return sendJson(response, 502, { code, error });
    }
    const runId = result?.workflow_run_id || result?.data?.id;
    const data = result?.data;
    if (isSemanticRejection(result) || isSemanticRejection(data)) return rejectPlan(response);
    if (data?.status !== 'succeeded') {
      if (/Structured output validation failed/.test(data?.error || '')) {
        return sendJson(response, 502, { code: 'INVALID_OUTPUT', error: '智能整理返回的格式不符合约定，请核对训练内容后重试。原文已保留。', runId });
      }
      return sendJson(response, 502, { code: 'WORKFLOW_FAILED', error: '智能整理暂时未能完成，原文已保留，请稍后重试或改用本地规则整理。', runId });
    }
    const output = data.outputs?.plan ?? data.outputs;
    const plan = typeof output === 'string' ? JSON.parse(output) : output;
    if (isSemanticRejection(plan)) return rejectPlan(response);
    if (!Array.isArray(plan?.exercises)) return sendJson(response, 502, { code: 'INVALID_OUTPUT', error: '未能稳定解析出动作列表，请尝试按「动作 + 组数×次数」补充描述。', runId });
    return sendJson(response, 200, plan);
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') return sendJson(response, 504, { code: 'TIMEOUT', error: '智能整理响应超时，原文已保留，请稍后重试。' });
    if (error instanceof SyntaxError) return sendJson(response, 502, { code: 'INVALID_OUTPUT', error: '整理结果格式异常，原文已保留，请稍后重试。' });
    return sendJson(response, 502, { code: 'CONNECTION_FAILED', error: '云端智能整理服务暂时不可达，原文已保留，可直接使用本地规则整理。' });
  }
}

createServer(async (request, response) => {
  if (!hosts.has(request.headers.host)) return sendJson(response, 403, { error: '本地服务' });
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    if (pathname === '/api/plan' && request.method === 'POST') return await generate(request, response);
    if (request.method !== 'GET') return sendJson(response, 405, { error: '不支持该方法' });
    if (pathname === '/jianlian-test.apk') {
      const apk = await readFile(join(directory, 'android', 'jianlian-test.apk'));
      response.writeHead(200, { 'Content-Type': 'application/vnd.android.package-archive', 'Content-Disposition': 'attachment; filename="jianlian-test.apk"', 'Content-Length': apk.length, 'Cache-Control': 'no-store' });
      return response.end(apk);
    }
    const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
    const type = types[extname(relative)];
    if (!type || !(scripts.has(relative) || /^assets\/(?:[\w-]+\/)*[\w.-]+\.(?:svg|png|jpe?g|webp)$/.test(relative))) {
      return sendJson(response, 404, { error: '文件不存在' });
    }
    let file = await readFile(join(directory, relative));
    if (relative === 'index.html' && apiKey) file = file.toString('utf8').replace('name="jianlian-plan-workflow" content="disabled"', 'name="jianlian-plan-workflow" content="enabled"');
    response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    response.end(file);
  } catch {
    sendJson(response, 404, { error: '文件不存在' });
  }
}).listen(port, address, () => console.log(`简炼 http://${address}:${port} · 计划整理${apiKey ? '已接入' : '未配置'}`));
