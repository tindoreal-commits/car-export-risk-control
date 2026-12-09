# 报告与数据规范

> 三份产出必须同源、同编号、可互相追溯：**报告（人看）/ JSON（机器读）/ CSV（开会用）**。

---

## 一、结论口径

| 条件 | 结论 | 允许的下一步 |
|---|---|---|
| 任一红灯 | **禁行 / 立即整改** | 停止付款、停止发运、停止签约；逐条处置后重跑 |
| 仅黄灯 | **带条件放行** | 写明条件、责任人、期限，到期复评 |
| 红黄皆无 | **放行** | 仍需人工签字，不得口头放行 |

风险得分 = `100 − 红灯数 × 14 − 黄灯数 × 5`，下限 0。**只用于排序与横向比较，不能替代逐条判断。**

编号规则：`RC-YYYYMMDD-NNN`（例 `RC-20261208-001`），与报告、JSON、CSV 三处一致。

---

## 二、Markdown 报告模板

```markdown
# 汽车出口业务风险查核报告

编号：RC-YYYYMMDD-NNN　｜　查核时间：YYYY-MM-DD HH:mm　｜　规则版本：v1.2（62 条）

## 一、业务要素
| 项 | 值 |
|---|---|
| 业务类型 | B 整车出口 · 外采车源 |
| 目的国 | 俄罗斯 / 中亚（EAEU） |
| 合同金额 | 380 万元 / 24 台 |
| 客户 | （脱敏后填写） |

## 二、查核结论
本次共触发红灯 X 项、黄灯 Y 项，风险得分 Z，机器判定为 **禁行 / 立即整改**。

## 三、问题清单
| # | 环节 | 等级 | 规则 | 问题 | 风险说明 | 处置建议 | 人工处置 |
|---|---|---|---|---|---|---|---|
| 1 | 车源 | 🔴 | S01 | 权属状态异常：查封 | … | … | 已整改（附解封证明） |

## 四、附件与抽取来源

| 附件 | 类型 | 解析状态 |
|---|---|---|
| contract-HT2026-0188.pdf | PDF | 已抽取 |

| 字段 | 抽取值 | 置信 | 已应用 |
|---|---|---|---|
| 合同编号 | HT-2026-0188 | 高 | 是 |

## 五、处置要求
1. （按优先级列 3–5 条，每条写清责任人与期限）

## 六、人工审核
- 审核人：　　- 日期：　　- 最终结论：放行 / 带条件 / 缓做 / 禁行
- 审核意见：

## 七、声明
本报告由规则引擎生成，规则来源见 references/。机器查核不免除人工审核责任，
不构成法律、税务或投资建议。
```

**硬要求**：
- 每条问题必须带**规则编号**与**出处**，否则无法倒查；
- 人工处置列不得留空（红灯尤其）；
- 脱敏对外时只保留环节、等级、规则号，删掉客户名与精确金额。

---

## 三、JSON 结构

与工作台「导出 JSON」完全一致，字段不可改名：

```json
{
  "tool": "汽车出口SOP风险控制工作台",
  "version": "1.1",
  "caseNo": "RC-20261208-001",
  "ts": "2026-12-08 19:40:00",
  "inputs": {
    "bizType": "B", "market": "俄罗斯 / 中亚（EAEU）",
    "amount": "380", "qty": "24",
    "srcType": "外采", "owner": "查封", "invoice": "无票", "vin": "否",
    "insp": "66", "soh": "64", "aging": "112", "deposit": "40", "supGrade": "C",
    "mode": "集装箱", "incoterm": "DDP", "carrier": "未知", "seaRoute": "红海航线",
    "blType": "电放", "destAgent": "无", "insurance": "仅基本险",
    "insCover": "不足 110%", "domesticCarrier": "无道路运输许可",
    "tempPlate": "75", "lashing": "未做", "demurrage": "未约定",
    "arrivalPdi": "未做", "detention": "超过 30 天",
    "term": "60", "prepay": "20", "credit": "未投保", "payPath": "第三方个人账户",
    "fx": "17", "creditScore": "55"
  },
  "score": 0,
  "verdict": "禁行 / 立即整改",
  "red": 25,
  "amber": 16,
  "findings": [
    {
      "id": "S01", "cat": "车源", "level": "red", "ref": "02 §2.1",
      "title": "权属状态异常：查封",
      "disp": "已整改", "note": "已取得解封裁定，车管所核验通过"
    }
  ],
  "attachments": [
    { "name": "contract-HT2026-0188.pdf", "type": "application/pdf", "size": 184320, "status": "已抽取" }
  ],
  "extraction": [
    { "field": "contractNo", "label": "合同编号", "value": "HT-2026-0188", "confidence": "high", "source": "contract-HT2026-0188.pdf", "applied": true },
    { "field": "incoterm", "label": "贸易术语", "value": "DDP", "confidence": "high", "source": "contract-HT2026-0188.pdf", "applied": true }
  ],
    "contracts": [
    { "name": "外贸合同.pdf", "type": "export", "typeName": "外贸合同", "sign": "both", "signScore": 100, "confirmed": true }
  ],
  "contractConfidence": "high",
  "confirmedFields": ["contractNo", "incoterm", "prepay"],
  "chatAlerts": [
    { "cls": "A", "word": "私户", "category": "资金", "level": "red", "source": "chat-01.png" }
  ],
  "aiReview": "（大模型复核意见，可空）",
  "review": {
    "reviewer": "张三 / 风控中心", "date": "2026-12-08",
    "decision": "带条件放行", "note": "解封证明已核验；账期改为 0，预付提至 50%"
  }
}
```

### 字段字典

| 字段 | 类型 | 说明 |
|---|---|---|
| `caseNo` | string | 主键，三份产出共用 |
| `inputs.*` | string | 原始录入值，**不做类型转换**，便于回溯 |
| `score` | number | 0–100 |
| `verdict` | enum | 放行 / 带条件放行 / 缓做 / 禁行 |
| `findings[].level` | enum | `red` / `amber` |
| `findings[].disp` | enum | 已整改 / 已升级审批 / 驳回（附理由）/ 接受风险（需上级签批） |
| `attachments[]` | array | 附件清单：名称、类型、字节数、解析状态（v1.2 起） |
| `extraction[]` | array | 抽取记录：字段、值、置信度、来源文件、是否已应用（v1.2 起） |
| `review.decision` | enum | 与 verdict 同集合 |

---

## 四、CSV 列定义

给月度风控会用，一行一个风险点：

```
编号,环节,等级,条款,问题,风险说明,处置建议,人工处置,备注
```

按环节透视，就能看出"这个月红点集中在哪"——比看总分有用得多。

---

## 五、归档

| 内容 | 留存 | 位置 |
|---|---|---|
| 报告 PDF | 7 年 | 业务档案 / 风控台账 |
| JSON | 7 年 | 系统库，按 caseNo 索引 |
| CSV | 3 年 | 月度会议材料 |

**留痕铁律**：接到任何调查通知后，只增不删；补录要标注补录时间与补录人。
