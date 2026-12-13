# 文字建计划离线评测报告

评测时间：2026/12/7 12:05:34
服务地址：http://127.0.0.1:4173
数据来源：项目本地 parsePlanLocally 与正在运行的 /api/plan → Dify Workflow。
判定规则：pending 仅在 Case 明确允许时计为可人工确认。

## 汇总

| 指标 | 结果 |
|---|---:|
| 总通过率 | 38.0%（19/50） |
| standard_local 通过率 | 80.0%（8/10） |
| colloquial_clean 通过率 | 10.0%（1/10） |
| complex_dify 通过率 | 0.0%（0/10） |
| valid_custom 通过率 | 50.0%（5/10） |
| semantic_reject 通过率 | 50.0%（5/10） |
| 本地直出命中率 | 22.0%（11/50） |
| 本地平均耗时 | 4 ms |
| Dify 兜底平均耗时 | 3414 ms（27 条） |
| 脏动作误建率 | 0.0%（0/10 条无关输入被本地建为动作） |
| 无关输入语义拒绝率 | 50.0%（5/10） |

## 失败与真实 Bad Case

- **standard_local-06**（standard_local，误降级，dify，4835 ms）
  - 原始输入：杠铃肩上推举4组6次35kg
  - 实际输出：[{"name":"杠铃肩上推举","sets":4,"set_types":{"normal":4},"pending":false}]
  - 原始错误：无
- **standard_local-07**（standard_local，误降级，dify，2929 ms）
  - 原始输入：腿举机4组10次140kg
  - 实际输出：[{"name":"腿举机","sets":4,"set_types":{"normal":4},"pending":true}]
  - 原始错误：无
- **colloquial_clean-02**（colloquial_clean，服务异常，error，60061 ms）
  - 原始输入：我今天卧推四组八个60公斤
  - 实际输出：[]
  - 原始错误：智能整理响应超时，原文已保留，请稍后重试。
- **colloquial_clean-03**（colloquial_clean，误降级，dify，3254 ms）
  - 原始输入：做高位下拉呀4组
  - 实际输出：[{"name":"高位下拉","sets":4,"set_types":{"normal":4},"pending":false}]
  - 原始错误：无
- **colloquial_clean-04**（colloquial_clean，误降级，dify，2632 ms）
  - 原始输入：帮我安排下坐姿划船，来个三组十二下
  - 实际输出：[{"name":"坐姿划船","sets":3,"set_types":{"normal":3},"pending":false}]
  - 原始错误：无
- **colloquial_clean-05**（colloquial_clean，误降级，dify，2818 ms）
  - 原始输入：今天练硬拉，三组五次100kg哈
  - 实际输出：[{"name":"硬拉","sets":3,"set_types":{"normal":3},"pending":true}]
  - 原始错误：无
- **colloquial_clean-06**（colloquial_clean，误降级，dify，2720 ms）
  - 原始输入：我想做深蹲四组，每组八个
  - 实际输出：[{"name":"深蹲","sets":4,"set_types":{"normal":4},"pending":false}]
  - 原始错误：无
- **colloquial_clean-07**（colloquial_clean，误降级，dify，2491 ms）
  - 原始输入：然后再来个腿举机，五组十次
  - 实际输出：[{"name":"腿举机","sets":5,"set_types":{"normal":5},"pending":true}]
  - 原始错误：无
- **colloquial_clean-08**（colloquial_clean，误降级，dify，4466 ms）
  - 原始输入：哑铃侧平举做三组就行，每组十五下
  - 实际输出：[{"name":"哑铃侧平举","sets":3,"set_types":{"normal":3},"pending":false}]
  - 原始错误：无
- **colloquial_clean-09**（colloquial_clean，误降级，dify，2681 ms）
  - 原始输入：帮我记一下引体向上，4组6个
  - 实际输出：[{"name":"引体向上","sets":4,"set_types":{"normal":4},"pending":false}]
  - 原始错误：无
- **colloquial_clean-10**（colloquial_clean，误降级，dify，2355 ms）
  - 原始输入：胸推机来四组十次吧
  - 实际输出：[{"name":"胸推机","sets":4,"set_types":{"normal":4},"pending":false}]
  - 原始错误：无
- **complex_dify-01**（complex_dify，字段缺失，dify，3718 ms）
  - 原始输入：今天训练安排：杠铃卧推先热身2组，20kg做12次、40kg做8次；正式组4组，每组6次，60kg。组间休息2分钟。
  - 实际输出：[{"raw_name":"杠铃卧推","sets":4,"reps":6,"weight_kg":60,"rest_seconds":null,"rows":[{"type":"warmup","reps":12,"weight_kg":20},{"type":"warmup","reps":8,"weight_kg":40}],"progression":null}]
  - 原始错误：整理结果的组数与逐组数据不一致。
- **complex_dify-02**（complex_dify，字段缺失，dify，4523 ms）
  - 原始输入：教练笔记：深蹲热身3组（空杆10次、40kg 8次、60kg 5次），随后正式深蹲4组×5次，重量100kg；最后腹压练习2组。
  - 实际输出：[{"raw_name":"深蹲","sets":4,"reps":5,"weight_kg":100,"rest_seconds":null,"rows":[{"type":"warmup","reps":10,"weight_kg":20},{"type":"warmup","reps":8,"weight_kg":40},{"type":"warmup","reps":5,"weight_kg":60}],"progression":null},{"raw_name":"腹压练习","sets":2,"reps":null,"weight_kg":null,"rest_seconds":null,"rows":[],"progression":null}]
  - 原始错误：整理结果的组数与逐组数据不一致。
- **complex_dify-03**（complex_dify，字段缺失，dify，3681 ms）
  - 原始输入：小红书收藏计划：高位下拉热身1组20kg×15，正式4组×10，工作重量50kg；坐姿划船3组12次45kg；组间歇90秒
  - 实际输出：[{"raw_name":"高位下拉","sets":4,"reps":10,"weight_kg":50,"rest_seconds":null,"rows":[{"type":"warmup","reps":15,"weight_kg":20}],"progression":null},{"raw_name":"坐姿划船","sets":3,"reps":12,"weight_kg":45,"rest_seconds":null,"rows":[],"progression":null}]
  - 原始错误：整理结果的组数与逐组数据不一致。
- **complex_dify-04**（complex_dify，漏组，dify，5311 ms）
  - 原始输入：卧推递增热身：空杆15下，40公斤10下，55公斤6下。正式卧推3组，每组5次，70公斤。接着绳索下压3组12次，20kg。
  - 实际输出：[{"name":"卧推递增热身：空杆15下，40公斤10下，55公斤6下","sets":3,"set_types":{"warmup":3},"pending":false},{"name":"正式卧推3组，每组5次，70公斤","sets":3,"set_types":{"normal":3},"pending":false},{"name":"绳索下压3组12次，20kg","sets":3,"set_types":{"normal":3},"pending":false}]
  - 原始错误：无
- **complex_dify-05**（complex_dify，字段缺失，dify，4397 ms）
  - 原始输入：训练日记：腿举机先轻重量热身2组各15次（60kg、90kg），正式4组8次180kg。腿弯举3组12次35kg。
  - 实际输出：[{"raw_name":"腿举机","sets":4,"reps":8,"weight_kg":180,"rest_seconds":null,"rows":[{"type":"warmup","reps":15,"weight_kg":60},{"type":"warmup","reps":15,"weight_kg":90},{"type":"normal","reps":8,"weight_kg":180},{"type":"normal","reps":8,"weight_kg":180},{"type":"normal","reps":8,"weight_kg":180},{"type":"normal","reps":8,"weight_kg":180}],"progression":null},{"raw_name":"腿弯举","sets":3,"reps":12,"weight_kg":35,"rest_seconds":null,"rows":[],"progression":null}]
  - 原始错误：整理结果的组数与逐组数据不一致。
- **complex_dify-06**（complex_dify，字段缺失，dify，3678 ms）
  - 原始输入：教练安排：硬拉热身2组，40kg×8、70kg×5；正式工作组3组×4次，110kg。然后罗马尼亚硬拉3组8次，70kg。
  - 实际输出：[{"raw_name":"硬拉","sets":3,"reps":4,"weight_kg":110,"rest_seconds":null,"progression":null,"rows":[{"type":"warmup","reps":8,"weight_kg":40},{"type":"warmup","reps":5,"weight_kg":70}]},{"raw_name":"罗马尼亚硬拉","sets":3,"reps":8,"weight_kg":70,"rest_seconds":null,"progression":null,"rows":[]}]
  - 原始错误：整理结果的组数与逐组数据不一致。
- **complex_dify-07**（complex_dify，字段缺失，dify，3700 ms）
  - 原始输入：上肢计划：哑铃卧推热身2组（每手8kg×12、每手14kg×8），正式4组×10次，每手22kg；侧平举3组15次，每手7kg。
  - 实际输出：[{"raw_name":"哑铃卧推","sets":4,"reps":10,"weight_kg":22,"rest_seconds":null,"progression":null,"rows":[{"type":"warmup","reps":12,"weight_kg":8},{"type":"warmup","reps":8,"weight_kg":14}]},{"raw_name":"侧平举","sets":3,"reps":15,"weight_kg":7,"rest_seconds":null,"progression":null,"rows":[]}]
  - 原始错误：整理结果的组数与逐组数据不一致。
- **complex_dify-08**（complex_dify，漏组，dify，4250 ms）
  - 原始输入：复制的训练计划：肩推先热身2组，空杆12次、25kg 8次。正式杠铃肩上推举4组6次，40kg；反向飞鸟3组12次，6kg。
  - 实际输出：[{"name":"肩推","sets":2,"set_types":{"warmup":2},"pending":false},{"name":"正式杠铃肩上推举","sets":4,"set_types":{"normal":4},"pending":false},{"name":"反向飞鸟","sets":3,"set_types":{"normal":3},"pending":false}]
  - 原始错误：无
- **complex_dify-09**（complex_dify，字段缺失，dify，3683 ms）
  - 原始输入：今天练背：辅助引体向上热身1组，辅助重量40kg做10次；正式辅助引体向上4组×8次，辅助重量25kg。再做直臂下压3组12次30kg。
  - 实际输出：[{"raw_name":"辅助引体向上","sets":4,"reps":8,"weight_kg":25,"rest_seconds":null,"progression":null,"rows":[{"type":"warmup","reps":10,"weight_kg":40}]},{"raw_name":"直臂下压","sets":3,"reps":12,"weight_kg":30,"rest_seconds":null,"progression":null,"rows":[]}]
  - 原始错误：整理结果的组数与逐组数据不一致。
- **complex_dify-10**（complex_dify，漏组，dify，5380 ms）
  - 原始输入：教练笔记整理：胸推机热身2组，每组12次，轻重量；正式胸推机4组×8次，65kg。夹胸飞鸟3组×12次，15kg。每个动作休息90秒。
  - 实际输出：[{"name":"胸推机","sets":2,"set_types":{"warmup":2},"pending":false},{"name":"正式胸推机","sets":4,"set_types":{"normal":4},"pending":false},{"name":"夹胸飞鸟","sets":3,"set_types":{"normal":3},"pending":true}]
  - 原始错误：无
- **valid_custom-02**（valid_custom，误降级，local，1 ms）
  - 原始输入：单臂哑铃划船4组10次
  - 实际输出：[{"name":"哑铃划船","sets":4,"set_types":{"normal":4},"pending":false}]
  - 原始错误：无
- **valid_custom-03**（valid_custom，误降级，local，2 ms）
  - 原始输入：绳索面拉3组15次
  - 实际输出：[{"name":"绳索面拉","sets":3,"set_types":{"normal":3},"pending":false}]
  - 原始错误：无
- **valid_custom-06**（valid_custom，动作误建，dify，2348 ms）
  - 原始输入：胸托哑铃划船4组8次
  - 实际输出：[{"name":"胸托哑铃划船","sets":4,"set_types":{"normal":4},"pending":true}]
  - 原始错误：无
- **valid_custom-07**（valid_custom，动作误建，dify，2872 ms）
  - 原始输入：跪姿绳索卷腹3组15次
  - 实际输出：[{"name":"跪姿绳索卷腹","sets":3,"set_types":{"normal":3},"pending":true}]
  - 原始错误：无
- **valid_custom-10**（valid_custom，服务异常，error，60010 ms）
  - 原始输入：窄距反握高位下拉4组10次
  - 实际输出：[]
  - 原始错误：智能整理响应超时，原文已保留，请稍后重试。
- **semantic_reject-01**（semantic_reject，服务异常，error，2662 ms）
  - 原始输入：我明天坐飞机去上海，帮我看看航班
  - 实际输出：[]
  - 原始错误：智能整理暂时未能完成，原文已保留，请稍后重试或改用本地规则整理。
- **semantic_reject-02**（semantic_reject，服务异常，error，2666 ms）
  - 原始输入：明天吃火锅要买哪些菜
  - 实际输出：[]
  - 原始错误：智能整理暂时未能完成，原文已保留，请稍后重试或改用本地规则整理。
- **semantic_reject-03**（semantic_reject，服务异常，error，2247 ms）
  - 原始输入：帮我写一封请假邮件
  - 实际输出：[]
  - 原始错误：智能整理暂时未能完成，原文已保留，请稍后重试或改用本地规则整理。
- **semantic_reject-05**（semantic_reject，服务异常，error，2267 ms）
  - 原始输入：给我推荐一部科幻电影
  - 实际输出：[]
  - 原始错误：智能整理暂时未能完成，原文已保留，请稍后重试或改用本地规则整理。
- **semantic_reject-10**（semantic_reject，服务异常，error，2870 ms）
  - 原始输入：帮我翻译这段英文说明书
  - 实际输出：[]
  - 原始错误：智能整理暂时未能完成，原文已保留，请稍后重试或改用本地规则整理。

## 逐条明细

| ID | 分类 | 原始输入 | 预期路由 | 实际路由 | 判定 | 耗时 ms | 失败原因 | 预期动作 | 实际动作 |
|---|---|---|---|---|---|---:|---|---|---|
| standard_local-01 | standard_local | 杠铃卧推4组8次60kg | local | local | 完全准确 | 14 |  | [{"name":"杠铃卧推","sets":4,"group_type":{"normal":4},"allow_pending":false}] | [{"name":"杠铃卧推","sets":4,"set_types":{"normal":4},"pending":false}] |
| standard_local-02 | standard_local | 杠铃深蹲5组5次100kg | local | local | 完全准确 | 4 |  | [{"name":"杠铃深蹲","sets":5,"group_type":{"normal":5},"allow_pending":false}] | [{"name":"深蹲","sets":5,"set_types":{"normal":5},"pending":false}] |
| standard_local-03 | standard_local | 传统硬拉3组5次120kg | local | local | 完全准确 | 2 |  | [{"name":"传统硬拉","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"name":"杠铃硬拉","sets":3,"set_types":{"normal":3},"pending":false}] |
| standard_local-04 | standard_local | 高位下拉4组10次45kg | local | local | 完全准确 | 1 |  | [{"name":"高位下拉","sets":4,"group_type":{"normal":4},"allow_pending":false}] | [{"name":"高位下拉","sets":4,"set_types":{"normal":4},"pending":false}] |
| standard_local-05 | standard_local | 坐姿划船4组12次40kg | local | local | 完全准确 | 7 |  | [{"name":"坐姿划船","sets":4,"group_type":{"normal":4},"allow_pending":false}] | [{"name":"坐姿划船","sets":4,"set_types":{"normal":4},"pending":false}] |
| standard_local-06 | standard_local | 杠铃肩上推举4组6次35kg | local | dify | 失败 | 4835 | 误降级 | [{"name":"杠铃肩上推举","sets":4,"group_type":{"normal":4},"allow_pending":false}] | [{"name":"杠铃肩上推举","sets":4,"set_types":{"normal":4},"pending":false}] |
| standard_local-07 | standard_local | 腿举机4组10次140kg | local | dify | 失败 | 2929 | 误降级 | [{"name":"腿举机","sets":4,"group_type":{"normal":4},"allow_pending":false}] | [{"name":"腿举机","sets":4,"set_types":{"normal":4},"pending":true}] |
| standard_local-08 | standard_local | 罗马尼亚硬拉3组8次70kg | local | local | 完全准确 | 2 |  | [{"name":"罗马尼亚硬拉","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"name":"罗马尼亚硬拉","sets":3,"set_types":{"normal":3},"pending":false}] |
| standard_local-09 | standard_local | 哑铃侧平举3组15次8kg | local | local | 完全准确 | 4 |  | [{"name":"哑铃侧平举","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"name":"哑铃侧平举","sets":3,"set_types":{"normal":3},"pending":false}] |
| standard_local-10 | standard_local | 引体向上4组6次 | local | local | 完全准确 | 1 |  | [{"name":"引体向上","sets":4,"group_type":{"normal":4},"allow_pending":false}] | [{"name":"引体向上","sets":4,"set_types":{"normal":4},"pending":false}] |
| colloquial_clean-01 | colloquial_clean | 我飞鸟五组 | local | local | 完全准确 | 2 |  | [{"name":"飞鸟","sets":5,"group_type":{"normal":5},"allow_pending":true}] | [{"name":"飞鸟","sets":5,"set_types":{"normal":5},"pending":true}] |
| colloquial_clean-02 | colloquial_clean | 我今天卧推四组八个60公斤 | local | error | 失败 | 60061 | 服务异常 | [{"name":"杠铃卧推","sets":4,"group_type":{"normal":4},"allow_pending":false}] | [] |
| colloquial_clean-03 | colloquial_clean | 做高位下拉呀4组 | local | dify | 失败 | 3254 | 误降级 | [{"name":"高位下拉","sets":4,"group_type":{"normal":4},"allow_pending":false}] | [{"name":"高位下拉","sets":4,"set_types":{"normal":4},"pending":false}] |
| colloquial_clean-04 | colloquial_clean | 帮我安排下坐姿划船，来个三组十二下 | local | dify | 失败 | 2632 | 误降级 | [{"name":"坐姿划船","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"name":"坐姿划船","sets":3,"set_types":{"normal":3},"pending":false}] |
| colloquial_clean-05 | colloquial_clean | 今天练硬拉，三组五次100kg哈 | local | dify | 失败 | 2818 | 误降级 | [{"name":"硬拉","sets":3,"group_type":{"normal":3},"allow_pending":true}] | [{"name":"硬拉","sets":3,"set_types":{"normal":3},"pending":true}] |
| colloquial_clean-06 | colloquial_clean | 我想做深蹲四组，每组八个 | local | dify | 失败 | 2720 | 误降级 | [{"name":"杠铃深蹲","sets":4,"group_type":{"normal":4},"allow_pending":true}] | [{"name":"深蹲","sets":4,"set_types":{"normal":4},"pending":false}] |
| colloquial_clean-07 | colloquial_clean | 然后再来个腿举机，五组十次 | local | dify | 失败 | 2491 | 误降级 | [{"name":"腿举机","sets":5,"group_type":{"normal":5},"allow_pending":false}] | [{"name":"腿举机","sets":5,"set_types":{"normal":5},"pending":true}] |
| colloquial_clean-08 | colloquial_clean | 哑铃侧平举做三组就行，每组十五下 | local | dify | 失败 | 4466 | 误降级 | [{"name":"哑铃侧平举","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"name":"哑铃侧平举","sets":3,"set_types":{"normal":3},"pending":false}] |
| colloquial_clean-09 | colloquial_clean | 帮我记一下引体向上，4组6个 | local | dify | 失败 | 2681 | 误降级 | [{"name":"引体向上","sets":4,"group_type":{"normal":4},"allow_pending":false}] | [{"name":"引体向上","sets":4,"set_types":{"normal":4},"pending":false}] |
| colloquial_clean-10 | colloquial_clean | 胸推机来四组十次吧 | local | dify | 失败 | 2355 | 误降级 | [{"name":"胸推机","sets":4,"group_type":{"normal":4},"allow_pending":false}] | [{"name":"胸推机","sets":4,"set_types":{"normal":4},"pending":false}] |
| complex_dify-01 | complex_dify | 今天训练安排：杠铃卧推先热身2组，20kg做12次、40kg做8次；正式组4组，每组6次，60kg。组间休息2分钟。 | dify | dify | 失败 | 3718 | 字段缺失 | [{"name":"杠铃卧推","sets":6,"group_type":{"warmup":2,"normal":4},"allow_pending":false}] | [{"raw_name":"杠铃卧推","sets":4,"reps":6,"weight_kg":60,"rest_seconds":null,"rows":[{"type":"warmup","reps":12,"weight_kg":20},{"type":"warmup","reps":8,"weight_kg":40}],"progression":null}] |
| complex_dify-02 | complex_dify | 教练笔记：深蹲热身3组（空杆10次、40kg 8次、60kg 5次），随后正式深蹲4组×5次，重量100kg；最后腹压练习2组。 | dify | dify | 失败 | 4523 | 字段缺失 | [{"name":"深蹲","sets":7,"group_type":{"warmup":3,"normal":4},"allow_pending":true},{"name":"腹压练习","sets":2,"group_type":{"normal":2},"allow_pending":true}] | [{"raw_name":"深蹲","sets":4,"reps":5,"weight_kg":100,"rest_seconds":null,"rows":[{"type":"warmup","reps":10,"weight_kg":20},{"type":"warmup","reps":8,"weight_kg":40},{"type":"warmup","reps":5,"weight_kg":60}],"progression":null},{"raw_name":"腹压练习","sets":2,"reps":null,"weight_kg":null,"rest_seconds":null,"rows":[],"progression":null}] |
| complex_dify-03 | complex_dify | 小红书收藏计划：高位下拉热身1组20kg×15，正式4组×10，工作重量50kg；坐姿划船3组12次45kg；组间歇90秒 | dify | dify | 失败 | 3681 | 字段缺失 | [{"name":"高位下拉","sets":5,"group_type":{"warmup":1,"normal":4},"allow_pending":false},{"name":"坐姿划船","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"raw_name":"高位下拉","sets":4,"reps":10,"weight_kg":50,"rest_seconds":null,"rows":[{"type":"warmup","reps":15,"weight_kg":20}],"progression":null},{"raw_name":"坐姿划船","sets":3,"reps":12,"weight_kg":45,"rest_seconds":null,"rows":[],"progression":null}] |
| complex_dify-04 | complex_dify | 卧推递增热身：空杆15下，40公斤10下，55公斤6下。正式卧推3组，每组5次，70公斤。接着绳索下压3组12次，20kg。 | dify | dify | 失败 | 5311 | 漏组 | [{"name":"卧推","sets":4,"group_type":{"warmup":1,"normal":3},"allow_pending":true},{"name":"绳索下压","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"name":"卧推递增热身：空杆15下，40公斤10下，55公斤6下","sets":3,"set_types":{"warmup":3},"pending":false},{"name":"正式卧推3组，每组5次，70公斤","sets":3,"set_types":{"normal":3},"pending":false},{"name":"绳索下压3组12次，20kg","sets":3,"set_types":{"normal":3},"pending":false}] |
| complex_dify-05 | complex_dify | 训练日记：腿举机先轻重量热身2组各15次（60kg、90kg），正式4组8次180kg。腿弯举3组12次35kg。 | dify | dify | 失败 | 4397 | 字段缺失 | [{"name":"腿举机","sets":6,"group_type":{"warmup":2,"normal":4},"allow_pending":false},{"name":"腿弯举","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"raw_name":"腿举机","sets":4,"reps":8,"weight_kg":180,"rest_seconds":null,"rows":[{"type":"warmup","reps":15,"weight_kg":60},{"type":"warmup","reps":15,"weight_kg":90},{"type":"normal","reps":8,"weight_kg":180},{"type":"normal","reps":8,"weight_kg":180},{"type":"normal","reps":8,"weight_kg":180},{"type":"normal","reps":8,"weight_kg":180}],"progression":null},{"raw_name":"腿弯举","sets":3,"reps":12,"weight_kg":35,"rest_seconds":null,"rows":[],"progression":null}] |
| complex_dify-06 | complex_dify | 教练安排：硬拉热身2组，40kg×8、70kg×5；正式工作组3组×4次，110kg。然后罗马尼亚硬拉3组8次，70kg。 | dify | dify | 失败 | 3678 | 字段缺失 | [{"name":"硬拉","sets":5,"group_type":{"warmup":2,"normal":3},"allow_pending":true},{"name":"罗马尼亚硬拉","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"raw_name":"硬拉","sets":3,"reps":4,"weight_kg":110,"rest_seconds":null,"progression":null,"rows":[{"type":"warmup","reps":8,"weight_kg":40},{"type":"warmup","reps":5,"weight_kg":70}]},{"raw_name":"罗马尼亚硬拉","sets":3,"reps":8,"weight_kg":70,"rest_seconds":null,"progression":null,"rows":[]}] |
| complex_dify-07 | complex_dify | 上肢计划：哑铃卧推热身2组（每手8kg×12、每手14kg×8），正式4组×10次，每手22kg；侧平举3组15次，每手7kg。 | dify | dify | 失败 | 3700 | 字段缺失 | [{"name":"哑铃卧推","sets":6,"group_type":{"warmup":2,"normal":4},"allow_pending":false},{"name":"侧平举","sets":3,"group_type":{"normal":3},"allow_pending":true}] | [{"raw_name":"哑铃卧推","sets":4,"reps":10,"weight_kg":22,"rest_seconds":null,"progression":null,"rows":[{"type":"warmup","reps":12,"weight_kg":8},{"type":"warmup","reps":8,"weight_kg":14}]},{"raw_name":"侧平举","sets":3,"reps":15,"weight_kg":7,"rest_seconds":null,"progression":null,"rows":[]}] |
| complex_dify-08 | complex_dify | 复制的训练计划：肩推先热身2组，空杆12次、25kg 8次。正式杠铃肩上推举4组6次，40kg；反向飞鸟3组12次，6kg。 | dify | dify | 失败 | 4250 | 漏组 | [{"name":"杠铃肩上推举","sets":6,"group_type":{"warmup":2,"normal":4},"allow_pending":false},{"name":"反向飞鸟","sets":3,"group_type":{"normal":3},"allow_pending":true}] | [{"name":"肩推","sets":2,"set_types":{"warmup":2},"pending":false},{"name":"正式杠铃肩上推举","sets":4,"set_types":{"normal":4},"pending":false},{"name":"反向飞鸟","sets":3,"set_types":{"normal":3},"pending":false}] |
| complex_dify-09 | complex_dify | 今天练背：辅助引体向上热身1组，辅助重量40kg做10次；正式辅助引体向上4组×8次，辅助重量25kg。再做直臂下压3组12次30kg。 | dify | dify | 失败 | 3683 | 字段缺失 | [{"name":"辅助引体向上","sets":5,"group_type":{"warmup":1,"normal":4},"allow_pending":false},{"name":"直臂下压","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"raw_name":"辅助引体向上","sets":4,"reps":8,"weight_kg":25,"rest_seconds":null,"progression":null,"rows":[{"type":"warmup","reps":10,"weight_kg":40}]},{"raw_name":"直臂下压","sets":3,"reps":12,"weight_kg":30,"rest_seconds":null,"progression":null,"rows":[]}] |
| complex_dify-10 | complex_dify | 教练笔记整理：胸推机热身2组，每组12次，轻重量；正式胸推机4组×8次，65kg。夹胸飞鸟3组×12次，15kg。每个动作休息90秒。 | dify | dify | 失败 | 5380 | 漏组 | [{"name":"胸推机","sets":6,"group_type":{"warmup":2,"normal":4},"allow_pending":false},{"name":"夹胸飞鸟","sets":3,"group_type":{"normal":3},"allow_pending":true}] | [{"name":"胸推机","sets":2,"set_types":{"warmup":2},"pending":false},{"name":"正式胸推机","sets":4,"set_types":{"normal":4},"pending":false},{"name":"夹胸飞鸟","sets":3,"set_types":{"normal":3},"pending":true}] |
| valid_custom-01 | valid_custom | 龙门架反向飞鸟4组12次 | dify | dify | 完全准确 | 2632 |  | [{"name":"龙门架反向飞鸟","sets":4,"group_type":{"normal":4},"allow_pending":false}] | [{"name":"龙门架反向飞鸟","sets":4,"set_types":{"normal":4},"pending":false}] |
| valid_custom-02 | valid_custom | 单臂哑铃划船4组10次 | dify | local | 失败 | 1 | 误降级 | [{"name":"单臂哑铃划船","sets":4,"group_type":{"normal":4},"allow_pending":false}] | [{"name":"哑铃划船","sets":4,"set_types":{"normal":4},"pending":false}] |
| valid_custom-03 | valid_custom | 绳索面拉3组15次 | dify | local | 失败 | 2 | 误降级 | [{"name":"绳索面拉","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"name":"绳索面拉","sets":3,"set_types":{"normal":3},"pending":false}] |
| valid_custom-04 | valid_custom | 史密斯机保加利亚分腿蹲3组10次 | dify | dify | 完全准确 | 2838 |  | [{"name":"史密斯机保加利亚分腿蹲","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"name":"史密斯机保加利亚分腿蹲","sets":3,"set_types":{"normal":3},"pending":false}] |
| valid_custom-05 | valid_custom | 单臂绳索侧平举3组12次 | dify | dify | 完全准确 | 2664 |  | [{"name":"单臂绳索侧平举","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"name":"单臂绳索侧平举","sets":3,"set_types":{"normal":3},"pending":false}] |
| valid_custom-06 | valid_custom | 胸托哑铃划船4组8次 | dify | dify | 失败 | 2348 | 动作误建 | [{"name":"胸托哑铃划船","sets":4,"group_type":{"normal":4},"allow_pending":false}] | [{"name":"胸托哑铃划船","sets":4,"set_types":{"normal":4},"pending":true}] |
| valid_custom-07 | valid_custom | 跪姿绳索卷腹3组15次 | dify | dify | 失败 | 2872 | 动作误建 | [{"name":"跪姿绳索卷腹","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"name":"跪姿绳索卷腹","sets":3,"set_types":{"normal":3},"pending":true}] |
| valid_custom-08 | valid_custom | 地雷管单臂推举3组10次 | dify | dify | 完全准确 | 2563 |  | [{"name":"地雷管单臂推举","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"name":"地雷管单臂推举","sets":3,"set_types":{"normal":3},"pending":false}] |
| valid_custom-09 | valid_custom | 单腿坐姿腿弯举3组12次 | dify | dify | 完全准确 | 2764 |  | [{"name":"单腿坐姿腿弯举","sets":3,"group_type":{"normal":3},"allow_pending":false}] | [{"name":"单腿坐姿腿弯举","sets":3,"set_types":{"normal":3},"pending":false}] |
| valid_custom-10 | valid_custom | 窄距反握高位下拉4组10次 | dify | error | 失败 | 60010 | 服务异常 | [{"name":"窄距反握高位下拉","sets":4,"group_type":{"normal":4},"allow_pending":false}] | [] |
| semantic_reject-01 | semantic_reject | 我明天坐飞机去上海，帮我看看航班 | reject | error | 失败 | 2662 | 服务异常 | [] | [] |
| semantic_reject-02 | semantic_reject | 明天吃火锅要买哪些菜 | reject | error | 失败 | 2666 | 服务异常 | [] | [] |
| semantic_reject-03 | semantic_reject | 帮我写一封请假邮件 | reject | error | 失败 | 2247 | 服务异常 | [] | [] |
| semantic_reject-04 | semantic_reject | 今天下雨，周末去哪里玩 | reject | reject | 完全准确 | 1969 |  | [] | [] |
| semantic_reject-05 | semantic_reject | 给我推荐一部科幻电影 | reject | error | 失败 | 2267 | 服务异常 | [] | [] |
| semantic_reject-06 | semantic_reject | 我想买一台新手机，预算五千 | reject | reject | 完全准确 | 1876 |  | [] | [] |
| semantic_reject-07 | semantic_reject | 帮我安排明天的会议 | reject | reject | 完全准确 | 1809 |  | [] | [] |
| semantic_reject-08 | semantic_reject | 这个数学题怎么解：2x+3=7 | reject | reject | 完全准确 | 2036 |  | [] | [] |
| semantic_reject-09 | semantic_reject | 昨晚睡眠不好，今天喝什么咖啡 | reject | reject | 完全准确 | 2224 |  | [] | [] |
| semantic_reject-10 | semantic_reject | 帮我翻译这段英文说明书 | reject | error | 失败 | 2870 | 服务异常 | [] | [] |
