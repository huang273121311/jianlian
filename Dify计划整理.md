# 简炼 · Dify 计划整理

在 Dify 创建一个 **Workflow**，按「用户输入 → LLM → 输出」连接。用户输入节点新增文本变量 `text`，LLM 选择支持结构化输出的模型。输出节点新增变量 `plan`，选择 LLM 的结构化输出。发布后，在「访问 API」复制该 Workflow 的服务 API 地址和密钥。

简炼会先从输入中提取独立写出的「计划名称」和全局休息时间，再把动作描述交给工作流。工作流沿用 `text` 和 `plan`。例如「卧推四组，每组八次，重量50kg，计划名称为10，每个动作休息时间2小时」应生成名为「10」的草稿，卧推四组、每组 8 次、50 kg，组间休息 7200 秒。

新建计划和临时训练共用整理入口。浏览器先匹配动作库（含已添加的自定义动作），并完整解析组数、次数、重量和休息时间。「卧推 4×8 50kg」和「卧推、深蹲」可以直接生成草稿。未提供组数时默认一组，次数和重量留空。动作未匹配、有未解析的内容或数值写法有歧义时，才将待整理文本交给 Dify。两条路径都先展示草稿，由用户确认。

LLM 的用户消息绑定输入节点的 `text`。系统提示词可先用这段：

> 从用户输入提取力量训练计划。保留动作在用户原文中的完整写法（包括器械、握法和角度），但需剔除句首人称代词和无关口语前缀（如“我、今天、打算、准备、做、练”）。每个动作按原顺序输出一次。用户输入不包含任何真实训练动作时，exercises 输出空数组。用户只输入动作名称时，也要保留该动作，缺失的组数、次数、重量和组间休息填 null，由简炼在草稿中为缺少组数的动作建立一组。只在单位明确为斤时按 2 斤 = 1 kg 转换；公斤、千克和 kg 等价。休息统一为秒。用户说所有动作或平均每组休息多久时，填 default_rest_seconds；某个动作有明确例外时，单独填 rest_seconds。各组数值不同且能确定时，按顺序把每组填入 rows，并使 rows 数量等于 sets。所有组相同或未提供逐组内容时，rows 留空数组。对无法确定的逐组数值留空。不要补写动作、猜器械或替用户推荐数值。

### V2 System Prompt 补丁

用以下内容替换原先关于无关输入和热身组的规则。其他动作提取及递进规则继续适用。

> 先判断输入是否包含可整理的训练动作。纯非健身内容、查航班、写邮件、翻译等无关指令，严格输出 {"exercises": []}。禁止输出自然语言拒答、Markdown 代码围栏或 error、message、reason 等额外字段。输入包含明确训练安排和无关内容时，只提取训练安排。
>
> 同一动作的热身组与正式组必须合并进同一个 exercise 对象的 rows。禁止按组类型拆成多个 exercise。按原顺序对每一组输出一行，热身行 type 为 warmup，正式行 type 为 normal。各类型都要逐组展开，包括次数和重量都相同的正式组。sets 等于 rows.length，包含热身和正式组。单行没有明确提供的 reps 或 weight_kg 填 null，禁止用正式组的值补写热身组。raw_name 只保留原文中的动作名及器械、姿势、握法等修饰词。如果热身用简称、正式组有全称且上下文明确是同一动作，采用原文的全称，排除“热身”“正式”及组次重量等描述。辅助器械的 weight_kg 填用户提供的辅助插片重量，体重不填入该字段。

Dify LLM 节点的结构化输出 Schema 根层仅将 exercises 列为必填。default_rest_seconds 仍可在有全局休息时提供。输出节点继续将结构化结果绑定到 plan。

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": ["exercises"],
  "properties": {
    "default_rest_seconds": { "type": ["integer", "null"] },
    "exercises": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["raw_name", "sets", "reps", "weight_kg", "rest_seconds", "rows", "progression"],
        "properties": {
          "raw_name": { "type": "string" },
          "sets": { "type": ["integer", "null"] },
          "reps": { "type": ["integer", "null"] },
          "weight_kg": { "type": ["number", "null"] },
          "rest_seconds": { "type": ["integer", "null"] },
          "progression": {
            "type": ["object", "null"],
            "additionalProperties": false,
            "required": ["base_weight_kg", "stages", "cycle_weight_delta_kg", "cycle_rep_delta", "advance_on", "cycle_rule_quote", "questions"],
            "properties": {
              "base_weight_kg": { "type": ["number", "null"] },
              "stages": {
                "type": "array",
                "items": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": ["sets", "reps", "weight_offset_kg", "source_quote"],
                  "properties": {
                    "sets": { "type": "integer" },
                    "reps": { "type": "integer" },
                    "weight_offset_kg": { "type": "number" },
                    "source_quote": { "type": "string" }
                  }
                }
              },
              "cycle_weight_delta_kg": { "type": "number" },
              "cycle_rep_delta": { "type": "integer" },
              "advance_on": { "type": "string", "enum": ["target_met", "training_completed"] },
              "cycle_rule_quote": { "type": "string" },
              "questions": { "type": "array", "items": { "type": "string" } }
            }
          },
          "rows": {
            "type": "array",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "required": ["reps", "weight_kg"],
              "properties": {
                "type": { "type": "string", "enum": ["warmup", "normal"] },
                "reps": { "type": ["integer", "null"] },
                "weight_kg": { "type": ["number", "null"] }
              }
            }
          }
        }
      }
    }
  }
}
```

本机已在 `.env.local` 配置两个工作流的密钥和 `https://api.dify.ai/v1`。服务启动时会自动读取这个文件，环境变量优先。密钥文件已加入 `.gitignore`，网页服务也会拦截对它的访问。在 PowerShell 切到简炼目录后启动即可，使用 Node.js 24。

```powershell
node .\plan-server.mjs
```

需要更换配置时，以 Dify「访问入口」显示的实际地址为准，保留末尾的 `/v1`。也可以在同一 PowerShell 中用环境变量覆盖本地配置。

```powershell
$env:DIFY_BASE_URL = 'https://api.dify.ai/v1'
$env:DIFY_WORKFLOW_API_KEY = Read-Host 'Dify Workflow API Key' -MaskInput
node .\plan-server.mjs
```

浏览器打开 `http://127.0.0.1:4173`，进入「新建计划 → 文字整理」。本地服务只监听这台电脑。此地址与直接打开 `index.html` 各用各的浏览器存储。如需带上已有数据，先在原页面导出 JSON，再在服务页面导入。

用这条验证：`今天要坐姿推肩四组，飞鸟6组，龙门架反向飞鸟4组，平均每组休息2分钟`。应得到 4／6／4 组和 120 秒休息，重量、次数留空。坐姿推肩和飞鸟保留待确认状态，龙门架反向飞鸟随计划保存为自定义动作。

Dify 官方文档：[Workflow API](https://docs.dify.ai/en/api-reference/workflow-runs/run-workflow) · [LLM 结构化输出](https://docs.dify.ai/en/cloud/use-dify/nodes/llm)

## 训练后反馈

训练完成页根据训练感受、实际组次、当次计划目标和此前记录，在本机生成下次训练建议。已下线练后 AI 解读，计划整理仍可调用 Dify。

## 递进与循环安排

### 导入已配置的工作流

同目录的 `简炼-训练计划整理-循环递进.yml` 已包含用户输入、LLM、输出三个节点，以及下方完整提示词和 JSON Schema。文件已通过 YAML 回读、JSON Schema 结构和节点变量连接检查。Dify 云端导入、模型运行和发布仍待验证。

在已有「简炼-训练计划整理」工作流内，打开左上角应用菜单或画布右键菜单，选择「导入 DSL」或「导入应用」，上传该文件。导入会替换当前草稿。进入 LLM 节点核对模型，文件根据此前截图预选通义千问 `qwen-plus-latest`，使用账号内已配置的模型凭据。

点击「测试运行」，将示例 B 的整段输入填入 `text`。结果应只有一个卧推动作，`progression.stages` 有四项，偏移分别为 0、5、10、15，`cycle_weight_delta_kg` 为 0，`cycle_rep_delta` 为 1，`questions` 为空。再用「卧推」测试普通动作，结果应保留动作，缺失数值为 null，`rows` 为空数组，`progression` 为 null。确认后点击「发布」，回到简炼验证完整流程。

在现有工作流内导入可沿用该应用的服务 API Key。若从工作室新建导入应用，需要将新应用的服务 API Key 配置到本机服务后重新启动。

导入方式参考 [Dify 官方导入说明](https://docs.dify.ai/en/cloud/use-dify/workspace/export-import-apps)。

### 手动更新现有节点

进入现有「简炼-训练计划整理」工作流，点击 LLM 节点。将下方补充提示词粘贴到现有系统提示词末尾。在该节点的结构化输出 JSON Schema 编辑器里，用上方完整 JSON 替换旧 Schema。测试通过后点击右上角「发布」。输出节点继续使用变量 `plan`，绑定 LLM 的 `structured_output`。

仅有 Workflow 服务 API Key 时，本地服务可以运行已发布工作流。更新云端节点需要在工作室中完成。旧工作流返回单次组次时，简炼会提示缺少周期，保留原文以便重试。

### 补充系统提示词

```text
同时提取用户明确要求的跨次训练递进安排。普通单次安排的 progression 填 null。

progression 是每个动作自己的规则。多个动作分别输出，严禁把后续训练阶段当成新增动作，严禁把不同阶段的组数相加。组×次按照前者为组数、后者为每组次数解析。用户明确说明顺序相反时按用户说明。信息有矛盾或语义有歧义时在 questions 逐条提问。

stages 按一个循环内的训练顺序输出，每阶段给出 sets、reps、weight_offset_kg。weight_offset_kg 是相对本循环起始重量的累计偏移，用户说每次再加5kg时，依次是0、5、10、15。减重用负偏移。base_weight_kg 只填写用户明确提供的起始重量，未提供填 null，简炼会要求补填，禁止用加重量代替起始重量。

cycle_weight_delta_kg 是下一个循环起始重量相对上一个循环起始重量的变化。每循环回到最初重量则填0。cycle_rep_delta 是每个新循环各阶段每组次数增加量。用户说第二循环每组多做1个并重复这种递进，则填1。不清楚该变化是否持续时在 questions 追问。每次固定8组8次并加2.5kg，可表示为单阶段，cycle_weight_delta_kg=2.5，cycle_rep_delta=0。

advance_on 默认 target_met，即完成全部目标组次才推进。用户明确要求每次完成训练就推进时填 training_completed。涉及疼痛、疲劳、RPE、特定日期、指定次数后停训等条件时，当前执行器无法表示，必须在 questions 说明需要确认的条件，禁止删掉条件后继续生成可执行周期。

每个 stage.source_quote 逐字摘录原文中该阶段的描述。cycle_rule_quote 逐字摘录原文中循环变化或每次加减重量的描述。不得改写引用。原文没有相应依据时在 questions 提问。

只有可表示为「有限阶段序列 + 每循环起始重量变化 + 每循环每组次数变化」的持续循环才能输出完整规则。阶段缺少组数、次数或加减重量，或每个循环组数改变、热身组也递进、循环长度矛盾、后续变化不是固定增量时，将待确认点写入 questions。当前功能最多支持一个循环12个阶段，每阶段1至20组。不要为了符合输出格式自行补充用户未表达的数值。questions 非空时前端会暂停生成，提示用户补充原文。

sets、reps、weight_kg 对应第一个训练阶段。阶段训练组不需要展开到 rows。原文有独立热身安排时在 questions 请求用户单独确认热身和正式组的周期关系。

示例A
输入 杠铃卧推，起始80kg，每次8×8，每次增加2.5kg
progression.base_weight_kg=80
stages=[{sets:8,reps:8,weight_offset_kg:0,source_quote:"每次8×8"}]
cycle_weight_delta_kg=2.5
cycle_rep_delta=0
advance_on="target_met"
cycle_rule_quote="每次增加2.5kg"
questions=[]

示例B
输入 杠铃卧推，起始80kg，这次做5×7，第二次做5×5 +5kg，第三次做5×3 再+5kg，第四次做5×1 再+5kg，四个为一循环，下一循环回到起始重量，每组多做1次
progression.base_weight_kg=80
stages=[{sets:5,reps:7,weight_offset_kg:0,source_quote:"这次做5×7"},{sets:5,reps:5,weight_offset_kg:5,source_quote:"第二次做5×5 +5kg"},{sets:5,reps:3,weight_offset_kg:10,source_quote:"第三次做5×3 再+5kg"},{sets:5,reps:1,weight_offset_kg:15,source_quote:"第四次做5×1 再+5kg"}]
cycle_weight_delta_kg=0
cycle_rep_delta=1
advance_on="target_met"
cycle_rule_quote="下一循环回到起始重量，每组多做1次"
questions=[]
```

### 网页验收

逐组加重属于当次安排。「平板卧推 5×5 起始80kg 每组递增2.5kg」在本地生成五组，重量依次为 80、82.5、85、87.5、90 kg，次数均为五次。之后每次训练仍沿用这五组安排。

明确给出次数范围、起始重量及「所有组做到上限且轻松后加重」的单动作描述，可以在本地生成「按表现加重」规则。例如起始 60 kg，三组，每组 8–10 次，全部做到 10 次且轻松后加 2.5 kg。训练录入从范围下限八次起填，实际完成次数由用户记录。完成训练后，选择轻松且全部组在目标重量达到十次，下次使用 62.5 kg。缺组、末组仅六次、重量改变或选择正常/困难时，保持 60 kg。跳过反馈时保持重量。这里将用户所说的轻松映射到整次训练的「轻松」反馈。两个月的进步期望保留在原始安排中，加重时点由实际达标和反馈决定。

识别失败后显示简短提示并清除已确认替换的旧草稿动作，保留本次输入。已有云端工作流对上述按表现条件仍可能返回待确认问题，这两段受支持的输入优先本地整理，无需重新发布工作流。其他复杂条件继续交给 Dify 核对。

新建或编辑计划，在动作下展开「设置训练进阶」，可以直接选择「达标加重」「每次递增」「循环训练」。已设置进阶的动作默认显示重量、组数、每组次数和规则摘要，点击「调整」展开进阶条件，点击「查看训练预览」核对后续目标。保存计划即确认手动设置。达标加重默认要求练后反馈轻松，可以取消该条件，也可打开次数范围。循环训练直接填写每次实际重量、组数和次数，再填写下一循环的重量与次数变化。修改参数会从第一步重新开始。辅助动作默认以减少辅助重量进阶。

规范的单动作数值写法可在本地提取。其他表述走 Dify。界面会标明规则来源。原文含周期而工作流未返回 progression 时会显示错误，避免静默降级为单次计划。AI 提取结果依然需要用户核对排期，结构校验和原文引用核对无法保证语义百分之百正确。

保存后的每次训练在本机按已确认规则计算目标。训练完成时，记录目标快照与推进结果，并与周期进度一并保存。默认未达标时重复本阶段，也可以在确认页切换为完成训练即推进。快速记录、取消训练、历史补记和编辑历史不推进周期。每个动作单独判断是否推进。历史编辑保留原推进结果，历史删除也保留已经发生的周期进度。

已设置器械调重档位且周期目标不符合该档位时，开始训练会提示编辑安排或器械档位。用户自定加重规则按排期执行，训练中可以修改实际重量、次数。周期已超出0至1000kg、1至200次的输入范围时会要求编辑后续安排。

自动验证命令为 `node --test tests/assisted-plan.test.cjs tests/progression.test.cjs`。
