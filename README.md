# 汽车出口风控工作台 · Car Export Risk Control

> 把汽车出口的一笔业务，从"凭经验点头"变成"按红线过闸"。
> 62 条规则 · 8 个环节 · 单文件离线运行 · 可作 Agent Skill 安装

![rules](https://img.shields.io/badge/rules-62-1F3864)
![offline](https://img.shields.io/badge/offline-100%25-2E5C8A)
![no%20build](https://img.shields.io/badge/build-none-success)
![license](https://img.shields.io/badge/license-MIT-blue)

作者 [@tindoreal](https://github.com/tindoreal) · 欢迎 issue 补充你踩过的坑

**[English](#english)** · [快速开始](#快速开始) · [规则一览](#规则一览) · [二次开发](#二次开发)

---

## 界面

![工作台总览](assets/preview-overview.png)

*左边录入业务要素，右边实时出红黄清单。这笔示例单子踩了 41 条线，得分 0，直接判定「禁行 / 立即整改」。*

![人工审核](assets/preview-review.png)

*红灯没处置完，「完成审核并生成报告」按钮是灰的。**这是硬卡点，不是提醒**——机器负责拦住，人负责签字。*

<sub>[查看完整界面（长图）](assets/preview-full.webp)</sub>

---

## 五步流程

```
1 信息甄别与录入 → 2 信息修正与确认 → 3 AI 规则查核 → 4 人工核验 → 5 记录存档
```

第 2 步是闸门：**字段没勾选确认，不进查核**。机器只负责读，人负责认。

### 入口一：合同文件

**一个案子可以挂多份合同**——外贸先签，后面才采购、再找货代。每份独立识别类型、独立一张核对表，互不覆盖。

每张表固定 6 个核心块：价格 / 日期 / 交付 / 支付 / 签章 / 违约。识别不到就留空手填，机器只负责省力。

**签字盖章单独评分**：双方签章=100，缺签字或缺盖章=70（橙色预警），两者都缺=40。这条必须人来判，机器看不出来。

上传后先判类型，再套对应要素表：

| 类型 | 识别信号 | 关键要素 |
|---|---|---|
| 外贸合同 | FOB/CIF/DDP、报关、信用证、提单 | 付款、账期、认证/售后责任、仲裁、签字盖章 |
| 采购合同 | 采购、供货、4S、增值税发票、大绿本 | 定金、发票类型、交车、退车、违约金 |
| 货代合同 | 订舱、运价、滞箱费、NVOCC、放单 | 运价、滞箱费分担、赔付上限、放单条件 |
| 融资/租赁合同 | 租金、首付、残值、回购、IRR | 融资额、租期、残值/回购价、所有权转移 |
| 二手车收购协议 | 收购、车况、检测、过户、瑕疵担保 | VIN、检测分、收购价、过户时限、违章抵押 |

与次名差距 <2 分标「待确认」——合同类型判错，后面全错，不让它猜。

### 入口二：聊天截图

OCR 后按三类词扫描，**不混在一个红黄清单里**：

| 类 | 词 | 触发 |
|---|---|---|
| A 风险词 | 私户、账外返点、双清包税、调表、借资质… | 红黄提醒，可一键转查核项 |
| B 交易要素 | 定金、订金、预付、水单、账期、金额、百分比 | 提示核对合同，不判风险 |
| C 承诺信号 | 同意、可以、没问题、就这么定 | 提示口头承诺要落书面 |

聊天提醒只进报告，**不参与风险打分**——一句"账期"不该把单子判死，但也不能没人看见。

## 附件与自动填表

不用再对着合同一条条往表里敲。把合同、登记证、检测报告拖进来，自动抽字段：

| 能力 | 离线 | 联网 |
|---|---|---|
| TXT / MD 文本 | ✅ 直接读 | — |
| **DOCX** | ✅ 零依赖解压（`DecompressionStream`），抽全文 | — |
| **PDF（有文字层）** | ⚠️ 需加载 pdf.js | ✅ 抽全文 |
| **PDF（扫描件）** | ❌ 抽不出字 | ✅ 渲染成图后逐页 OCR（前 3 页） |
| **图片（合同/登记证照片）** | ❌ | ✅ Tesseract 中文 OCR，**需逐字核对** |

抽得出 **25 类字段**：15 类可直接填表（VIN、合同号、金额、台数、签约日、Incoterms、账期、预付比例、目的国、客户名、许可证号、报关单号、登记证号、SOH、检测评分），10 类只做参考进报告（甲方/卖方、单价、金额大写、付款方式、交货期、装运港、目的港、HS 编码、车型、仲裁地）。

每条结果带**来源片段 + 置信度**，同一字段多值会标黄要求人工选，重复来源自动合并，绝不自动替你决定。每个文件都能「看全文」——抽错了就直接把全文复制给大模型。应用后**自动跑一遍 62 条规则**，直接出红黄清单。

> 说句实话：扫描件 OCR 的准确率不值得信任，真要快，把图片丢给任意多模态模型（Claude / GPT / DeepSeek），让它按 `references/report-format.md` 的字段输出 JSON，比内置 OCR 准得多。工作台的「粘贴文本」入口就是给这条路留的。

---

## 这是什么

一个**单文件网页工具**（`assets/workbench.html`），给做汽车出口的人用：

1. 录入一笔业务（车源、物流、单证、资金、清关、平台/配件、渠道）
2. 点一下，62 条红线规则自动查核，出红/黄清单
3. 每条红灯必须处置完，才能进入人工审核签字
4. 导出报告（打印/PDF）、JSON、CSV 三种归档

同时它也是一个 **Agent Skill**：任何支持 `SKILL.md` 的 agent（Claude Code、DeepSeek Harness 等）装上之后，能在对话里直接按同一套规则审单，不会凭记忆瞎编阈值。

**它不是什么**：不是法律意见，不是审批系统，不能替代律师和总经理签字。红灯它只负责拦住，放不放是人决定的。

---

## 为什么值得一看

汽车出口翻车，很少是"卖不动车"，多是四个环节同时失守：

- **车源**：钱付了，过户时发现查封——权属不在登记证书上，在系统里
- **物流**：电放提单先放了货，钱还没到；红海航线买了"全险"却没战争险
- **资金**：信审 55 分还给 60 天账期；收款进了第三方个人账户
- **渠道**：签了独家没写退出条款，一年不提货也拿他没办法

这 62 条规则，每一条都是从真实爆雷倒推出来的，不是拍脑袋写的原则。

---

## 快速开始

### 用法一：直接打开（30 秒）

```bash
git clone https://github.com/tindoreal/car-export-risk-control.git
```

双击 `assets/workbench.html`，用 Chrome / Edge 打开。点「载入示例」看一笔"处处踩线"的单子长什么样。

> 离线可用、不联网、数据只存本机浏览器，**没有任何数据上传**。

### 用法二：作为 Agent Skill

把整个目录放进你的 agent 技能目录：

```bash
# Claude Code
cp -r car-export-risk-control ~/.claude/skills/

# DeepSeek Harness 或其它支持 SKILL.md 的 agent
cp -r car-export-risk-control <your-skills-dir>/
```

之后直接说"帮我审一下这笔出口单子"，agent 会读 `SKILL.md` → 追问字段 → 按 `references/rules.md` 逐条比对 → 按 `references/report-format.md` 出报告。

### 用法三：只要规则，自建系统

`references/` 下是纯文本，可以直接喂给任何审批流、飞书多维表、钉钉宜搭：

| 文件 | 内容 |
|---|---|
| `references/thresholds.md` | 唯一阈值基线（账期、信审、汇率、SOH…） |
| `references/rules.md` | 62 条规则全表，带编号与出处 |
| `references/logistics.md` | 物流 20 条详解 |
| `references/business-lines.md` | 五条业务线的差异化控制 |
| `references/report-format.md` | 报告与 JSON 字段规范 |

---

## 规则一览

| 环节 | 条数 | 典型红线 |
|---|---|---|
| 车源 | 10 | 权属不清 · 无进项票 · VIN 五处不符 · SOH<70% · 准新车无售后确认书 |
| 物流 | 20 | 电放提单未收全款 · DDP 给账期 · 目的港无代理 · 红海无战争险 · 绑扎未做 |
| 单证 | 7 | 三单不一致 · 买单出口 · 借用报关资质 · 目的国无认证 |
| 资金 | 8 | 第三方个人账户收款 · 信审<60 仍赊销 · 预付不足 30% · 汇率波动>15% |
| 清关 | 4 | 低报货值 · 中亚转口进俄 · 右舵进左舵市场 |
| 平台 | 4 | 无检测报告 · 事故车未披露 · 保证金<5 万 |
| 配件 | 4 | 无授权原厂件 · 认证缺失 · 危险品未识别 |
| 渠道 | 5 | 独家无退出条款 · 达成率<80% · 合规权重<20% |

**结论口径**：任一红灯 → 禁行/立即整改；仅黄灯 → 带条件放行；全绿 → 放行（仍需签字）。

风险得分 = 100 − 红灯×14 − 黄灯×5（下限 0），只用于排序，不替代逐条判断。

---

## 目录结构

```
car-export-risk-control/
├── SKILL.md                     # Agent Skill 入口（frontmatter + 工作流）
├── README.md
├── LICENSE
├── CHANGELOG.md
├── PUBLISH.md                   # 发布到 GitHub 的步骤
├── assets/
│   ├── workbench.html           # 主工具，单文件 62 条规则
│   ├── preview-overview.png     # 截图：总览
│   ├── preview-review.png       # 截图：人工审核闸门
│   └── preview-full.webp        # 截图：完整界面（长图）
├── references/
│   ├── thresholds.md            # 阈值基线（唯一事实源）
│   ├── rules.md                 # 62 条规则总表
│   ├── logistics.md             # 物流 20 条详解
│   ├── business-lines.md        # 五条业务线差异
│   └── report-format.md         # 报告 / JSON 规范
├── examples/
│   ├── sample-report.md         # 一份填好的报告
│   └── sample-case.json         # 对应的结构化数据
├── scripts/
│   └── check-rules.mjs          # 校验规则数量与编号唯一性
└── .github/workflows/ci.yml     # 每次 push 自动跑校验
```

---

## 二次开发

### 加一条规则

1. 先改 `references/thresholds.md`（如果涉及新阈值），再改 `references/rules.md`（写触发条件与处置）；
2. 打开 `assets/workbench.html`，搜 `const RULES = [`，照现有格式加一条：

```js
{id:"L21", cat:"物流", lvl:"red", ref:"06 SOP §5",
 when:()=>v("xxx")==="某个值",
 t:()=>`问题标题 ${v("xxx")}`,
 d:"为什么危险，一句话讲清代价。",
 fix:"怎么处置，要能直接照着做。"},
```

3. 在 `scripts/check-rules.mjs` 里改 `EXPECTED` 数字，跑 `node scripts/check-rules.mjs`。

**纪律**：先改规则文档，再改代码——不许只在代码里偷偷加规则，三个月后没人知道它为什么存在。

### 改阈值

所有数字集中在 `references/thresholds.md` 和 HTML 的 `RULES` 数组里。改之前想清楚：这个数字是行业惯例、监管要求，还是你们公司的偏好？前两种别动，第三种随便改。

---

## English

A single-file, offline risk-control workbench for vehicle exporters (new cars, used cars, parts, dealer credit). 62 codified red-line rules across eight links — sourcing, logistics, documentation, payment, customs, platform, parts, channel.

- **Open it**: double-click `assets/workbench.html`, no build, no server, no network.
- **Install as an Agent Skill**: copy the folder into your `skills/` directory; the agent reads `SKILL.md` and applies the same rules.
- **Take the rules**: everything under `references/` is plain text, ready for any approval flow.

Not legal, tax, or investment advice. Red flags stop a deal; a human decides whether to release it.

---

## 免责声明

本工具基于公开法规、行业惯例与真实案例整理，仅供内部风控参考，**不构成法律、税务或投资建议**。金额档、账期、退出条款等参数需按属地法律与公司实际调整，落地前请经属地律师复核。使用者对最终业务决策负责。

---

## License

[MIT](LICENSE) —— 可商用、可修改，保留版权声明即可。

## 贡献

欢迎提 PR 补充你踩过的坑：新增规则请附上出处（法规条款/判例/公开报道），并同步更新 `references/`。
