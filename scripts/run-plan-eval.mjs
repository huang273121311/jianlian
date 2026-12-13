import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const fixture = await readFile(resolve(root, 'evals/plan-eval-cases.json'));
const cases = JSON.parse(fixture);
const origin = new URL(process.env.JIANLIAN_EVAL_URL || 'http://127.0.0.1:4173').origin;
const categories = ['standard_local', 'colloquial_clean', 'complex_dify', 'valid_custom', 'semantic_reject'];
if (cases.length !== 50 || categories.some(category => cases.filter(item => item.category === category).length !== 10)
    || new Set(cases.map(item => item.id)).size !== 50) {
  throw new Error('评测集应包含五类各十条且用例 ID 唯一。');
}

const context = { window: {}, console, crypto };
for (const file of ['exercise-sample.js', 'training-data.js', 'progression.js']) {
  runInNewContext(await readFile(resolve(root, file), 'utf8'), context, { filename: file });
}
const data = context.window.jianlianData;

// Ground truth is independent of the matcher. Only known display aliases are equivalent.
const aliases = new Map([
  ['杠铃深蹲', '深蹲'], ['传统硬拉', '杠铃硬拉'], ['腿举机', '腿举'], ['侧平举', '哑铃侧平举'],
]);
const nameKey = name => data.key(aliases.get(name) ?? name);
const isCustom = action => action.actionId?.startsWith('custom:');

function normalizeAction(action) {
  const rows = action.setsList?.length ? action.setsList : Array.from({ length: action.sets }, () => ({
    type: 'normal', weight: action.weight, reps: action.reps,
  }));
  const counts = {};
  for (const row of rows) counts[row.type ?? 'normal'] = (counts[row.type ?? 'normal'] ?? 0) + 1;
  return { ...action, group_type: counts, pending: data.isPendingAction(action.actionId), rows };
}

function compare(test, actual) {
  if (test.category === 'semantic_reject') return actual.length ? '动作误建' : '误拒绝或未返回拒绝态';
  if (test.category === 'colloquial_clean' && actual.some(isCustom)) return '动作误建';
  if (test.expected_actions.length !== actual.length) return '动作数量不符';
  for (const [index, expected] of test.expected_actions.entries()) {
    const exercise = actual[index];
    if (nameKey(expected.name) !== nameKey(exercise.name)) return isCustom(exercise) ? '动作误建' : '动作名称不符';
    if (exercise.pending && (!expected.allow_pending || !exercise.candidateIds?.some(id => data.library.some(item => item.id === id)))) {
      return '待确认态不符';
    }
    const types = new Set([...Object.keys(expected.group_type), ...Object.keys(exercise.group_type)]);
    if (exercise.sets !== expected.sets || exercise.rows.length !== expected.sets
        || [...types].some(type => exercise.group_type[type] !== expected.group_type[type])) {
      return '组数或组类型不符';
    }
    // The V1 fixture specifies auxiliary loads in the original utterance.
    if (test.id === 'complex_dify-09' && index === 0 && (!data.assisted(exercise)
        || exercise.rows.some(row => row.weight !== (row.type === 'warmup' ? 40 : 25)))) return '辅助插片重量不符';
  }
  return '';
}

const requestPlan = text => fetch(origin + '/api/plan', {
  method: 'POST',
  headers: { Origin: origin, 'Content-Type': 'application/json' },
  body: JSON.stringify({ text }),
  signal: AbortSignal.timeout(30000),
});

async function evaluate(test) {
  const started = performance.now();
  let outcome, failure, errorCode, errorMessage, actual = [];
  try {
    const { text, rest, bodyWeight } = data.planInput(test.input);
    if (!text) throw new Error('请在训练安排里至少填写一个动作。');
    outcome = await data.organizePlanText(text, [], rest, requestPlan);
    actual = outcome.exercises.map(exercise => normalizeAction(
      data.assisted(exercise) && bodyWeight != null ? { ...exercise, bodyWeight } : exercise,
    ));
    if (outcome.route === 'reject') failure = test.expected_route === 'reject' ? '' : '误拒绝';
    else failure = compare(test, actual);
  } catch (error) {
    outcome = { route: error.route ?? 'error', payload: error.payload };
    errorCode = error.code;
    errorMessage = error.message;
    failure = error.route === 'dify' ? '字段或组数据校验失败' : error.code ? '服务异常' : '本地解析校验失败';
  }
  return {
    ...test, route: outcome.route, actual, payload: outcome.payload,
    result: failure ? '失败' : actual.some(action => action.pending) ? '经 pending 可人工确认' : '完全准确',
    strict: !failure && outcome.route === test.expected_route,
    elapsed: performance.now() - started, failure, errorCode, errorMessage,
  };
}

const results = [];
for (const test of cases) {
  const item = await evaluate(test);
  results.push(item);
  console.log([item.id, item.route, item.result, item.strict ? '严格通过' : '严格未通过', Math.round(item.elapsed) + 'ms'].join(' '));
}

const success = item => item.result !== '失败';
const ratio = (count, total) => (100 * count / total).toFixed(1) + '%（' + count + '/' + total + '）';
const tally = (items, predicate) => ratio(items.filter(predicate).length, items.length);
const avg = items => items.length ? (items.reduce((sum, item) => sum + item.elapsed, 0) / items.length).toFixed(2) + ' ms' : '无';
const local = results.filter(item => item.route === 'local');
const dify = results.filter(item => item.route === 'dify');
const outside = results.filter(item => item.category === 'semantic_reject');
const dirty = item => item.failure === '动作误建';
const row = cells => '| ' + cells.map(value => String(value ?? '').replaceAll('|', '\\|').replace(/\r?\n/g, '<br>')).join(' | ') + ' |';
const block = (label, value) => ['', label, '', '~~~' + (typeof value === 'string' ? 'text' : 'json'),
  typeof value === 'string' ? value : JSON.stringify(value, null, 2), '~~~'];

const lines = [
  '# 简炼文字建计划评测 V2', '',
  '运行时间 ' + new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }) + '（北京时间）',
  '服务 ' + origin,
  '评测集 SHA-256 ' + createHash('sha256').update(fixture).digest('hex'),
  '同题基线见 [V1 报告](eval-report.md)。浏览器与评测使用同一分流函数。Dify 用例调用已发布的工作流。', '',
  '结果正确率比较动作顺序、名称、组数、各组类型与辅助插片样例。允许的待确认态计为可人工确认。严格通过还要求实际路由等于预期。', '',
  '语义拒绝率统计应用链路，包含服务端在请求 Dify 前识别出的明确非训练意图。', '',
  '原题 complex_dify-04 列出三组热身，但预期仅标注一组。本报告沿用原预期评分。', '',
  '## 通过率', '',
  '| 范围 | 端到端结果正确率（不限路由） | 严格路由 + 结果通过率 |',
  '|---|---:|---:|',
  row(['总计', tally(results, success), tally(results, item => item.strict)]),
  ...categories.map(category => {
    const items = results.filter(item => item.category === category);
    return row([category, tally(items, success), tally(items, item => item.strict)]);
  }), '',
  '## 路由与质量', '',
  '| 指标 | 结果 |', '|---|---:|',
  row(['本地直出命中率', ratio(local.length, results.length)]),
  row(['本地直出平均耗时', avg(local) + '（' + local.length + ' 条）']),
  row(['Dify 兜底平均耗时', avg(dify) + '（' + dify.length + ' 条非空响应，含结果校验失败）']),
  row(['脏动作误建率（全部样本，以错误生成为准）', tally(results, dirty)]),
  row(['无关输入语义拒绝率', tally(outside, item => item.route === 'reject')]),
  row(['服务异常', results.filter(item => item.failure === '服务异常').length + ' 条']), '',
  '## 逐条明细', '',
  '| ID | 输入 | 预期路由 | 实际路由 | 结果 | 严格通过 | 耗时 ms | 失败原因 |',
  '|---|---|---|---|---|---|---:|---|',
  ...results.map(item => row([item.id, item.input, item.expected_route, item.route, item.result,
    item.strict ? '是' : '否', item.elapsed.toFixed(2), item.failure || (item.strict ? '' : '路由不符')])), '',
  '## Bad Case 原始记录', '',
];
for (const item of results.filter(item => !item.strict)) {
  lines.push('### ' + item.id, '', item.failure || '路由不符',
    ...block('原始输入', item.input), ...block('预期动作', item.expected_actions),
    ...block('归一化后的实际动作', item.actual));
  if (item.payload !== undefined) lines.push(...block('接口原始响应', item.payload));
  if (item.errorMessage) lines.push(...block('错误码和错误消息', { code: item.errorCode, message: item.errorMessage }));
  lines.push('');
}
await writeFile(resolve(root, 'evals/eval-report-v2.md'), lines.join('\n') + '\n', 'utf8');
console.log('已写入 evals/eval-report-v2.md');
