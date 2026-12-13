# 简炼文字建计划评测 V2

运行时间 2026/12/7 13:49:45（北京时间）
服务 http://127.0.0.1:4187
评测集 SHA-256 926f886b62d52515b9196748d8d338cc866304af8bd05bb9bfb2c4f9a4503004
同题基线见 [V1 报告](eval-report.md)。浏览器与评测使用同一分流函数。Dify 用例调用已发布的工作流。

结果正确率比较动作顺序、名称、组数、各组类型与辅助插片样例。允许的待确认态计为可人工确认。严格通过还要求实际路由等于预期。

语义拒绝率统计应用链路，包含服务端在请求 Dify 前识别出的明确非训练意图。

原题 complex_dify-04 列出三组热身，但预期仅标注一组。本报告沿用原预期评分。

## 通过率

| 范围 | 端到端结果正确率（不限路由） | 严格路由 + 结果通过率 |
|---|---:|---:|
| 总计 | 92.0%（46/50） | 74.0%（37/50） |
| standard_local | 100.0%（10/10） | 100.0%（10/10） |
| colloquial_clean | 90.0%（9/10） | 90.0%（9/10） |
| complex_dify | 70.0%（7/10） | 70.0%（7/10） |
| valid_custom | 100.0%（10/10） | 10.0%（1/10） |
| semantic_reject | 100.0%（10/10） | 100.0%（10/10） |

## 路由与质量

| 指标 | 结果 |
|---|---:|
| 本地直出命中率 | 58.0%（29/50） |
| 本地直出平均耗时 | 0.67 ms（29 条） |
| Dify 兜底平均耗时 | 4766.74 ms（11 条非空响应，含结果校验失败） |
| 脏动作误建率（全部样本，以错误生成为准） | 0.0%（0/50） |
| 无关输入语义拒绝率 | 100.0%（10/10） |
| 服务异常 | 0 条 |

## 逐条明细

| ID | 输入 | 预期路由 | 实际路由 | 结果 | 严格通过 | 耗时 ms | 失败原因 |
|---|---|---|---|---|---|---:|---|
| standard_local-01 | 杠铃卧推4组8次60kg | local | local | 完全准确 | 是 | 4.28 |  |
| standard_local-02 | 杠铃深蹲5组5次100kg | local | local | 完全准确 | 是 | 0.84 |  |
| standard_local-03 | 传统硬拉3组5次120kg | local | local | 完全准确 | 是 | 0.42 |  |
| standard_local-04 | 高位下拉4组10次45kg | local | local | 完全准确 | 是 | 0.68 |  |
| standard_local-05 | 坐姿划船4组12次40kg | local | local | 完全准确 | 是 | 0.43 |  |
| standard_local-06 | 杠铃肩上推举4组6次35kg | local | local | 完全准确 | 是 | 0.48 |  |
| standard_local-07 | 腿举机4组10次140kg | local | local | 完全准确 | 是 | 0.43 |  |
| standard_local-08 | 罗马尼亚硬拉3组8次70kg | local | local | 完全准确 | 是 | 0.37 |  |
| standard_local-09 | 哑铃侧平举3组15次8kg | local | local | 完全准确 | 是 | 0.52 |  |
| standard_local-10 | 引体向上4组6次 | local | local | 完全准确 | 是 | 0.44 |  |
| colloquial_clean-01 | 我飞鸟五组 | local | local | 经 pending 可人工确认 | 是 | 0.86 |  |
| colloquial_clean-02 | 我今天卧推四组八个60公斤 | local | local | 失败 | 否 | 0.61 | 动作名称不符 |
| colloquial_clean-03 | 做高位下拉呀4组 | local | local | 完全准确 | 是 | 0.40 |  |
| colloquial_clean-04 | 帮我安排下坐姿划船，来个三组十二下 | local | local | 完全准确 | 是 | 0.55 |  |
| colloquial_clean-05 | 今天练硬拉，三组五次100kg哈 | local | local | 经 pending 可人工确认 | 是 | 0.51 |  |
| colloquial_clean-06 | 我想做深蹲四组，每组八个 | local | local | 完全准确 | 是 | 0.55 |  |
| colloquial_clean-07 | 然后再来个腿举机，五组十次 | local | local | 完全准确 | 是 | 0.44 |  |
| colloquial_clean-08 | 哑铃侧平举做三组就行，每组十五下 | local | local | 完全准确 | 是 | 0.59 |  |
| colloquial_clean-09 | 帮我记一下引体向上，4组6个 | local | local | 完全准确 | 是 | 0.39 |  |
| colloquial_clean-10 | 胸推机来四组十次吧 | local | local | 完全准确 | 是 | 0.39 |  |
| complex_dify-01 | 今天训练安排：杠铃卧推先热身2组，20kg做12次、40kg做8次；正式组4组，每组6次，60kg。组间休息2分钟。 | dify | dify | 完全准确 | 是 | 3959.05 |  |
| complex_dify-02 | 教练笔记：深蹲热身3组（空杆10次、40kg 8次、60kg 5次），随后正式深蹲4组×5次，重量100kg；最后腹压练习2组。 | dify | dify | 完全准确 | 是 | 4996.50 |  |
| complex_dify-03 | 小红书收藏计划：高位下拉热身1组20kg×15，正式4组×10，工作重量50kg；坐姿划船3组12次45kg；组间歇90秒 | dify | dify | 完全准确 | 是 | 4361.95 |  |
| complex_dify-04 | 卧推递增热身：空杆15下，40公斤10下，55公斤6下。正式卧推3组，每组5次，70公斤。接着绳索下压3组12次，20kg。 | dify | dify | 失败 | 否 | 6365.80 | 字段或组数据校验失败 |
| complex_dify-05 | 训练日记：腿举机先轻重量热身2组各15次（60kg、90kg），正式4组8次180kg。腿弯举3组12次35kg。 | dify | dify | 失败 | 否 | 4992.21 | 待确认态不符 |
| complex_dify-06 | 教练安排：硬拉热身2组，40kg×8、70kg×5；正式工作组3组×4次，110kg。然后罗马尼亚硬拉3组8次，70kg。 | dify | dify | 经 pending 可人工确认 | 是 | 6268.51 |  |
| complex_dify-07 | 上肢计划：哑铃卧推热身2组（每手8kg×12、每手14kg×8），正式4组×10次，每手22kg；侧平举3组15次，每手7kg。 | dify | dify | 完全准确 | 是 | 4684.35 |  |
| complex_dify-08 | 复制的训练计划：肩推先热身2组，空杆12次、25kg 8次。正式杠铃肩上推举4组6次，40kg；反向飞鸟3组12次，6kg。 | dify | dify | 失败 | 否 | 5193.89 | 动作数量不符 |
| complex_dify-09 | 今天练背：辅助引体向上热身1组，辅助重量40kg做10次；正式辅助引体向上4组×8次，辅助重量25kg。再做直臂下压3组12次30kg。 | dify | dify | 完全准确 | 是 | 3792.86 |  |
| complex_dify-10 | 教练笔记整理：胸推机热身2组，每组12次，轻重量；正式胸推机4组×8次，65kg。夹胸飞鸟3组×12次，15kg。每个动作休息90秒。 | dify | dify | 经 pending 可人工确认 | 是 | 4816.68 |  |
| valid_custom-01 | 龙门架反向飞鸟4组12次 | dify | local | 完全准确 | 否 | 0.61 | 路由不符 |
| valid_custom-02 | 单臂哑铃划船4组10次 | dify | local | 完全准确 | 否 | 0.49 | 路由不符 |
| valid_custom-03 | 绳索面拉3组15次 | dify | local | 完全准确 | 否 | 0.66 | 路由不符 |
| valid_custom-04 | 史密斯机保加利亚分腿蹲3组10次 | dify | dify | 完全准确 | 是 | 3002.39 |  |
| valid_custom-05 | 单臂绳索侧平举3组12次 | dify | local | 完全准确 | 否 | 0.78 | 路由不符 |
| valid_custom-06 | 胸托哑铃划船4组8次 | dify | local | 完全准确 | 否 | 0.91 | 路由不符 |
| valid_custom-07 | 跪姿绳索卷腹3组15次 | dify | local | 完全准确 | 否 | 0.55 | 路由不符 |
| valid_custom-08 | 地雷管单臂推举3组10次 | dify | local | 完全准确 | 否 | 0.40 | 路由不符 |
| valid_custom-09 | 单腿坐姿腿弯举3组12次 | dify | local | 完全准确 | 否 | 0.52 | 路由不符 |
| valid_custom-10 | 窄距反握高位下拉4组10次 | dify | local | 完全准确 | 否 | 0.43 | 路由不符 |
| semantic_reject-01 | 我明天坐飞机去上海，帮我看看航班 | reject | reject | 完全准确 | 是 | 1.21 |  |
| semantic_reject-02 | 明天吃火锅要买哪些菜 | reject | reject | 完全准确 | 是 | 0.82 |  |
| semantic_reject-03 | 帮我写一封请假邮件 | reject | reject | 完全准确 | 是 | 0.78 |  |
| semantic_reject-04 | 今天下雨，周末去哪里玩 | reject | reject | 完全准确 | 是 | 0.69 |  |
| semantic_reject-05 | 给我推荐一部科幻电影 | reject | reject | 完全准确 | 是 | 0.70 |  |
| semantic_reject-06 | 我想买一台新手机，预算五千 | reject | reject | 完全准确 | 是 | 0.66 |  |
| semantic_reject-07 | 帮我安排明天的会议 | reject | reject | 完全准确 | 是 | 0.61 |  |
| semantic_reject-08 | 这个数学题怎么解：2x+3=7 | reject | reject | 完全准确 | 是 | 0.57 |  |
| semantic_reject-09 | 昨晚睡眠不好，今天喝什么咖啡 | reject | reject | 完全准确 | 是 | 0.73 |  |
| semantic_reject-10 | 帮我翻译这段英文说明书 | reject | reject | 完全准确 | 是 | 0.72 |  |

## Bad Case 原始记录

### colloquial_clean-02

动作名称不符

原始输入

~~~text
我今天卧推四组八个60公斤
~~~

预期动作

~~~json
[
  {
    "name": "杠铃卧推",
    "sets": 4,
    "group_type": {
      "normal": 4
    },
    "allow_pending": false
  }
]
~~~

归一化后的实际动作

~~~json
[
  {
    "name": "卧推",
    "actionId": "pending:01ea3ce7-a91d-4c09-95c7-834d1bf3f064",
    "candidateIds": [
      "bench-press",
      "fedb:Dumbbell_Bench_Press"
    ],
    "sets": 4,
    "weight": 60,
    "reps": 8,
    "rest": null,
    "group_type": {
      "normal": 4
    },
    "pending": true,
    "rows": [
      {
        "type": "normal",
        "weight": 60,
        "reps": 8
      },
      {
        "type": "normal",
        "weight": 60,
        "reps": 8
      },
      {
        "type": "normal",
        "weight": 60,
        "reps": 8
      },
      {
        "type": "normal",
        "weight": 60,
        "reps": 8
      }
    ]
  }
]
~~~

### complex_dify-04

字段或组数据校验失败

原始输入

~~~text
卧推递增热身：空杆15下，40公斤10下，55公斤6下。正式卧推3组，每组5次，70公斤。接着绳索下压3组12次，20kg。
~~~

预期动作

~~~json
[
  {
    "name": "卧推",
    "sets": 4,
    "group_type": {
      "warmup": 1,
      "normal": 3
    },
    "allow_pending": true
  },
  {
    "name": "绳索下压",
    "sets": 3,
    "group_type": {
      "normal": 3
    },
    "allow_pending": false
  }
]
~~~

归一化后的实际动作

~~~json
[]
~~~

接口原始响应

~~~json
{
  "default_rest_seconds": null,
  "exercises": [
    {
      "raw_name": "卧推递增热身：空杆15下，40公斤10下，55公斤6下。正式卧推3组，每组5次，70公斤",
      "sets": 3,
      "reps": 5,
      "weight_kg": 70,
      "rest_seconds": null,
      "rows": [
        {
          "type": "warmup",
          "reps": 15,
          "weight_kg": 20
        },
        {
          "type": "warmup",
          "reps": 10,
          "weight_kg": 40
        },
        {
          "type": "warmup",
          "reps": 6,
          "weight_kg": 55
        },
        {
          "type": "normal",
          "reps": 5,
          "weight_kg": 70
        },
        {
          "type": "normal",
          "reps": 5,
          "weight_kg": 70
        },
        {
          "type": "normal",
          "reps": 5,
          "weight_kg": 70
        }
      ],
      "progression": null
    },
    {
      "raw_name": "绳索下压",
      "sets": 3,
      "reps": 12,
      "weight_kg": 20,
      "rest_seconds": null,
      "rows": [],
      "progression": null
    }
  ]
}
~~~

错误码和错误消息

~~~json
{
  "message": "动作名称无法与原文核对，请检查原文。"
}
~~~

### complex_dify-05

待确认态不符

原始输入

~~~text
训练日记：腿举机先轻重量热身2组各15次（60kg、90kg），正式4组8次180kg。腿弯举3组12次35kg。
~~~

预期动作

~~~json
[
  {
    "name": "腿举机",
    "sets": 6,
    "group_type": {
      "warmup": 2,
      "normal": 4
    },
    "allow_pending": false
  },
  {
    "name": "腿弯举",
    "sets": 3,
    "group_type": {
      "normal": 3
    },
    "allow_pending": false
  }
]
~~~

归一化后的实际动作

~~~json
[
  {
    "name": "腿举",
    "actionId": "fedb:Leg_Press",
    "sets": 6,
    "weight": 180,
    "reps": 8,
    "rest": null,
    "setsList": [
      {
        "weight": 60,
        "reps": 15,
        "type": "warmup"
      },
      {
        "weight": 90,
        "reps": 15,
        "type": "warmup"
      },
      {
        "weight": 180,
        "reps": 8,
        "type": "normal"
      },
      {
        "weight": 180,
        "reps": 8,
        "type": "normal"
      },
      {
        "weight": 180,
        "reps": 8,
        "type": "normal"
      },
      {
        "weight": 180,
        "reps": 8,
        "type": "normal"
      }
    ],
    "group_type": {
      "warmup": 2,
      "normal": 4
    },
    "pending": false,
    "rows": [
      {
        "weight": 60,
        "reps": 15,
        "type": "warmup"
      },
      {
        "weight": 90,
        "reps": 15,
        "type": "warmup"
      },
      {
        "weight": 180,
        "reps": 8,
        "type": "normal"
      },
      {
        "weight": 180,
        "reps": 8,
        "type": "normal"
      },
      {
        "weight": 180,
        "reps": 8,
        "type": "normal"
      },
      {
        "weight": 180,
        "reps": 8,
        "type": "normal"
      }
    ]
  },
  {
    "name": "腿弯举",
    "actionId": "pending:259c0597-a125-4995-b4be-e37d0a0852d8",
    "candidateIds": [
      "fedb:Lying_Leg_Curls",
      "fedb:Seated_Leg_Curl"
    ],
    "sets": 3,
    "weight": 35,
    "reps": 12,
    "rest": null,
    "setsList": [],
    "group_type": {
      "normal": 3
    },
    "pending": true,
    "rows": [
      {
        "type": "normal",
        "weight": 35,
        "reps": 12
      },
      {
        "type": "normal",
        "weight": 35,
        "reps": 12
      },
      {
        "type": "normal",
        "weight": 35,
        "reps": 12
      }
    ]
  }
]
~~~

接口原始响应

~~~json
{
  "default_rest_seconds": null,
  "exercises": [
    {
      "raw_name": "腿举机",
      "sets": 4,
      "reps": 8,
      "weight_kg": 180,
      "rest_seconds": null,
      "progression": null,
      "rows": [
        {
          "type": "warmup",
          "reps": 15,
          "weight_kg": 60
        },
        {
          "type": "warmup",
          "reps": 15,
          "weight_kg": 90
        },
        {
          "type": "normal",
          "reps": 8,
          "weight_kg": 180
        },
        {
          "type": "normal",
          "reps": 8,
          "weight_kg": 180
        },
        {
          "type": "normal",
          "reps": 8,
          "weight_kg": 180
        },
        {
          "type": "normal",
          "reps": 8,
          "weight_kg": 180
        }
      ]
    },
    {
      "raw_name": "腿弯举",
      "sets": 3,
      "reps": 12,
      "weight_kg": 35,
      "rest_seconds": null,
      "progression": null,
      "rows": []
    }
  ]
}
~~~

### complex_dify-08

动作数量不符

原始输入

~~~text
复制的训练计划：肩推先热身2组，空杆12次、25kg 8次。正式杠铃肩上推举4组6次，40kg；反向飞鸟3组12次，6kg。
~~~

预期动作

~~~json
[
  {
    "name": "杠铃肩上推举",
    "sets": 6,
    "group_type": {
      "warmup": 2,
      "normal": 4
    },
    "allow_pending": false
  },
  {
    "name": "反向飞鸟",
    "sets": 3,
    "group_type": {
      "normal": 3
    },
    "allow_pending": true
  }
]
~~~

归一化后的实际动作

~~~json
[
  {
    "name": "肩推",
    "actionId": "pending:2fd54e63-24f4-4151-9b85-1f1b16029e94",
    "candidateIds": [
      "shoulder-press",
      "barbell-overhead-press",
      "seated-dumbbell-press",
      "seated-barbell-press"
    ],
    "sets": 2,
    "weight": null,
    "reps": null,
    "rest": null,
    "setsList": [
      {
        "weight": 20,
        "reps": 12,
        "type": "warmup"
      },
      {
        "weight": 25,
        "reps": 8,
        "type": "warmup"
      }
    ],
    "group_type": {
      "warmup": 2
    },
    "pending": true,
    "rows": [
      {
        "weight": 20,
        "reps": 12,
        "type": "warmup"
      },
      {
        "weight": 25,
        "reps": 8,
        "type": "warmup"
      }
    ]
  },
  {
    "name": "杠铃肩上推举",
    "actionId": "barbell-overhead-press",
    "sets": 4,
    "weight": 40,
    "reps": 6,
    "rest": null,
    "setsList": [],
    "group_type": {
      "normal": 4
    },
    "pending": false,
    "rows": [
      {
        "type": "normal",
        "weight": 40,
        "reps": 6
      },
      {
        "type": "normal",
        "weight": 40,
        "reps": 6
      },
      {
        "type": "normal",
        "weight": 40,
        "reps": 6
      },
      {
        "type": "normal",
        "weight": 40,
        "reps": 6
      }
    ]
  },
  {
    "name": "反向飞鸟",
    "actionId": "custom:%E5%8F%8D%E5%90%91%E9%A3%9E%E9%B8%9F",
    "sets": 3,
    "weight": 6,
    "reps": 12,
    "rest": null,
    "setsList": [],
    "group_type": {
      "normal": 3
    },
    "pending": false,
    "rows": [
      {
        "type": "normal",
        "weight": 6,
        "reps": 12
      },
      {
        "type": "normal",
        "weight": 6,
        "reps": 12
      },
      {
        "type": "normal",
        "weight": 6,
        "reps": 12
      }
    ]
  }
]
~~~

接口原始响应

~~~json
{
  "default_rest_seconds": null,
  "exercises": [
    {
      "raw_name": "肩推",
      "sets": null,
      "reps": null,
      "weight_kg": null,
      "rest_seconds": null,
      "rows": [
        {
          "type": "warmup",
          "reps": 12,
          "weight_kg": 20
        },
        {
          "type": "warmup",
          "reps": 8,
          "weight_kg": 25
        }
      ],
      "progression": null
    },
    {
      "raw_name": "杠铃肩上推举",
      "sets": 4,
      "reps": 6,
      "weight_kg": 40,
      "rest_seconds": null,
      "rows": [],
      "progression": null
    },
    {
      "raw_name": "反向飞鸟",
      "sets": 3,
      "reps": 12,
      "weight_kg": 6,
      "rest_seconds": null,
      "rows": [],
      "progression": null
    }
  ]
}
~~~

### valid_custom-01

路由不符

原始输入

~~~text
龙门架反向飞鸟4组12次
~~~

预期动作

~~~json
[
  {
    "name": "龙门架反向飞鸟",
    "sets": 4,
    "group_type": {
      "normal": 4
    },
    "allow_pending": false
  }
]
~~~

归一化后的实际动作

~~~json
[
  {
    "name": "龙门架反向飞鸟",
    "actionId": "custom:%E9%BE%99%E9%97%A8%E6%9E%B6%E5%8F%8D%E5%90%91%E9%A3%9E%E9%B8%9F",
    "sets": 4,
    "weight": null,
    "reps": 12,
    "rest": null,
    "group_type": {
      "normal": 4
    },
    "pending": false,
    "rows": [
      {
        "type": "normal",
        "weight": null,
        "reps": 12
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 12
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 12
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 12
      }
    ]
  }
]
~~~

### valid_custom-02

路由不符

原始输入

~~~text
单臂哑铃划船4组10次
~~~

预期动作

~~~json
[
  {
    "name": "单臂哑铃划船",
    "sets": 4,
    "group_type": {
      "normal": 4
    },
    "allow_pending": false
  }
]
~~~

归一化后的实际动作

~~~json
[
  {
    "name": "单臂哑铃划船",
    "actionId": "custom:%E5%8D%95%E8%87%82%E5%93%91%E9%93%83%E5%88%92%E8%88%B9",
    "sets": 4,
    "weight": null,
    "reps": 10,
    "rest": null,
    "group_type": {
      "normal": 4
    },
    "pending": false,
    "rows": [
      {
        "type": "normal",
        "weight": null,
        "reps": 10
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 10
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 10
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 10
      }
    ]
  }
]
~~~

### valid_custom-03

路由不符

原始输入

~~~text
绳索面拉3组15次
~~~

预期动作

~~~json
[
  {
    "name": "绳索面拉",
    "sets": 3,
    "group_type": {
      "normal": 3
    },
    "allow_pending": false
  }
]
~~~

归一化后的实际动作

~~~json
[
  {
    "name": "绳索面拉",
    "actionId": "fedb:Face_Pull",
    "sets": 3,
    "weight": null,
    "reps": 15,
    "rest": null,
    "group_type": {
      "normal": 3
    },
    "pending": false,
    "rows": [
      {
        "type": "normal",
        "weight": null,
        "reps": 15
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 15
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 15
      }
    ]
  }
]
~~~

### valid_custom-05

路由不符

原始输入

~~~text
单臂绳索侧平举3组12次
~~~

预期动作

~~~json
[
  {
    "name": "单臂绳索侧平举",
    "sets": 3,
    "group_type": {
      "normal": 3
    },
    "allow_pending": false
  }
]
~~~

归一化后的实际动作

~~~json
[
  {
    "name": "单臂绳索侧平举",
    "actionId": "custom:%E5%8D%95%E8%87%82%E7%BB%B3%E7%B4%A2%E4%BE%A7%E5%B9%B3%E4%B8%BE",
    "sets": 3,
    "weight": null,
    "reps": 12,
    "rest": null,
    "group_type": {
      "normal": 3
    },
    "pending": false,
    "rows": [
      {
        "type": "normal",
        "weight": null,
        "reps": 12
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 12
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 12
      }
    ]
  }
]
~~~

### valid_custom-06

路由不符

原始输入

~~~text
胸托哑铃划船4组8次
~~~

预期动作

~~~json
[
  {
    "name": "胸托哑铃划船",
    "sets": 4,
    "group_type": {
      "normal": 4
    },
    "allow_pending": false
  }
]
~~~

归一化后的实际动作

~~~json
[
  {
    "name": "胸托哑铃划船",
    "actionId": "custom:%E8%83%B8%E6%89%98%E5%93%91%E9%93%83%E5%88%92%E8%88%B9",
    "sets": 4,
    "weight": null,
    "reps": 8,
    "rest": null,
    "group_type": {
      "normal": 4
    },
    "pending": false,
    "rows": [
      {
        "type": "normal",
        "weight": null,
        "reps": 8
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 8
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 8
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 8
      }
    ]
  }
]
~~~

### valid_custom-07

路由不符

原始输入

~~~text
跪姿绳索卷腹3组15次
~~~

预期动作

~~~json
[
  {
    "name": "跪姿绳索卷腹",
    "sets": 3,
    "group_type": {
      "normal": 3
    },
    "allow_pending": false
  }
]
~~~

归一化后的实际动作

~~~json
[
  {
    "name": "跪姿绳索卷腹",
    "actionId": "custom:%E8%B7%AA%E5%A7%BF%E7%BB%B3%E7%B4%A2%E5%8D%B7%E8%85%B9",
    "sets": 3,
    "weight": null,
    "reps": 15,
    "rest": null,
    "group_type": {
      "normal": 3
    },
    "pending": false,
    "rows": [
      {
        "type": "normal",
        "weight": null,
        "reps": 15
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 15
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 15
      }
    ]
  }
]
~~~

### valid_custom-08

路由不符

原始输入

~~~text
地雷管单臂推举3组10次
~~~

预期动作

~~~json
[
  {
    "name": "地雷管单臂推举",
    "sets": 3,
    "group_type": {
      "normal": 3
    },
    "allow_pending": false
  }
]
~~~

归一化后的实际动作

~~~json
[
  {
    "name": "地雷管单臂推举",
    "actionId": "custom:%E5%9C%B0%E9%9B%B7%E7%AE%A1%E5%8D%95%E8%87%82%E6%8E%A8%E4%B8%BE",
    "sets": 3,
    "weight": null,
    "reps": 10,
    "rest": null,
    "group_type": {
      "normal": 3
    },
    "pending": false,
    "rows": [
      {
        "type": "normal",
        "weight": null,
        "reps": 10
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 10
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 10
      }
    ]
  }
]
~~~

### valid_custom-09

路由不符

原始输入

~~~text
单腿坐姿腿弯举3组12次
~~~

预期动作

~~~json
[
  {
    "name": "单腿坐姿腿弯举",
    "sets": 3,
    "group_type": {
      "normal": 3
    },
    "allow_pending": false
  }
]
~~~

归一化后的实际动作

~~~json
[
  {
    "name": "单腿坐姿腿弯举",
    "actionId": "custom:%E5%8D%95%E8%85%BF%E5%9D%90%E5%A7%BF%E8%85%BF%E5%BC%AF%E4%B8%BE",
    "sets": 3,
    "weight": null,
    "reps": 12,
    "rest": null,
    "group_type": {
      "normal": 3
    },
    "pending": false,
    "rows": [
      {
        "type": "normal",
        "weight": null,
        "reps": 12
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 12
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 12
      }
    ]
  }
]
~~~

### valid_custom-10

路由不符

原始输入

~~~text
窄距反握高位下拉4组10次
~~~

预期动作

~~~json
[
  {
    "name": "窄距反握高位下拉",
    "sets": 4,
    "group_type": {
      "normal": 4
    },
    "allow_pending": false
  }
]
~~~

归一化后的实际动作

~~~json
[
  {
    "name": "窄距反握高位下拉",
    "actionId": "custom:%E7%AA%84%E8%B7%9D%E5%8F%8D%E6%8F%A1%E9%AB%98%E4%BD%8D%E4%B8%8B%E6%8B%89",
    "sets": 4,
    "weight": null,
    "reps": 10,
    "rest": null,
    "group_type": {
      "normal": 4
    },
    "pending": false,
    "rows": [
      {
        "type": "normal",
        "weight": null,
        "reps": 10
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 10
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 10
      },
      {
        "type": "normal",
        "weight": null,
        "reps": 10
      }
    ]
  }
]
~~~

