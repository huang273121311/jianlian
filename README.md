# 简炼（Jianlian）

面向力量训练爱好者与新手的极简训练记录与进阶决策工具。  
核心设计主线：**克制收敛 AI 边界（本地确定性规则优先 + Dify LLM 兜底 + 人工确认）+ 确定性进阶引擎 + 移动端单手极简体验**。

## 核心架构与特性

- **文字建计划混合路由（`training-data.js` / `progression.js` / `plan-server.mjs`）**
  - 常见规范写法与口语清洗后可稳定解析的输入走本地确定性规则直出（平均耗时 < 1 ms），零延迟、零额度消耗。
  - 复杂长文本、递增热身组、辅助器械及歧义语义走 `/api/plan` 调用 Dify Workflow 结构化提取，并经过 Schema 与原文核对护栏。
  - 明确区分「语义拒绝」与「服务异常」降级边界，对存在器械歧义的简称收敛为 `pending:` 待确认态，防止脏数据污染。
- **确定性进阶与练后决策引擎（`progression.js` / `training-review.js`）**
  - 主动下线实测重复且偶发幻觉的 AI 练后解读，完全由本地确定性规则生成按动作独立反馈的结构化决策卡。
  - 支持稳步进阶（双递增）、线性加重、阶段循环三种跨训练周期规则，内置器械物理档位约束与试重失败回退闭环。
- **Android 端侧探索（`android/`）**
  - 基于前台服务的组间休息计时与通知快捷操作原型（已在 OPPO 真机验收基础通知卡片）。

## 测试与离线评测

- **核心规则自动化回归测试（19/19 通过）**
  - 覆盖热身拆分、辅助负荷估算、组内递增、线性加重、四阶段循环、未达标保重、轻松反馈、档位校验及多动作防误吞边界。
  ```bash
  node --test tests/progression.test.cjs tests/assisted-plan.test.cjs
  ```
- **50 条真实口语离线评测（V2）**
  - 详见 [evals/eval-report-v2.md](evals/eval-report-v2.md) 与评测脚本 [scripts/run-plan-eval.mjs](scripts/run-plan-eval.mjs)。
  - 端到端结果正确率 **92.0%（46/50）**，脏动作误建率 **0.0%（0/50）**，无关输入语义拒绝率 **100.0%（10/10）**，本地直出平均耗时 **0.67 ms**。

## 本地运行

需要 Node.js 20+（无需额外 npm 依赖）：

```bash
# 如需启用 Dify 云端兜底，在根目录新建 .env.local 配置 DIFY_WORKFLOW_API_KEY 与 DIFY_BASE_URL
node plan-server.mjs
```

默认访问 `http://127.0.0.1:4173`；如需局域网手机访问，设置环境变量 `JIANLIAN_HOST=0.0.0.0` 后启动。

## 目录说明

- `index.html` / `app.js` / `interface.css` / `views.js` / `feature-views.js`：前端单页应用与移动端交互
- `training-data.js` / `progression.js` / `workout.js` / `training-review.js`：动作库、本地解析、进阶规则与复盘引擎
- `plan-server.mjs`：零依赖 Node HTTP 服务与 `/api/plan` Dify 代理
- `tests/`：19 项核心规则自动化测试
- `evals/` & `scripts/run-plan-eval.mjs`：50 条口语评测集、评测脚本与 V1/V2 报告
- `android/`：Android 前台休息计时通知原型源码
- `简炼-训练计划整理-循环递进.yml` & `Dify计划整理.md`：Dify Workflow 配置与设计说明
