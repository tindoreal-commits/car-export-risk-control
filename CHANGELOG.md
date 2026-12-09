# Changelog

格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [SemVer](https://semver.org/lang/zh-CN/)。

## [1.1.0] - 2026-12-08

### Added
- 物流风控独立成章，字段从 4 个扩到 18 个（合同 / 国内段 / 国际段 / 到港段）
- 新增物流规则 **L05–L20 共 16 条**：DDP 给账期、国内段无资质、临牌超期、承运人未知/临时、红海黑海无战争险、电放提单未收全款、目的港无代理、保额不足 110%、滞期费未约定、绑扎未做/一般、到港未做 PDI、滞港 7–30 天 / 超 30 天
- `references/logistics.md`：物流 20 条详解与发运前 12 项检查清单
- `scripts/check-rules.mjs`：规则数量、编号唯一性、分类配额、与 `rules.md` 一致性、内联脚本语法五重校验
- GitHub Actions CI：每次 push 自动跑校验
- `examples/`：一份填好的报告与对应 JSON

### Changed
- 工作台拆卡：「物流 · 单证 · 认证」拆为「物流与运输」「单证与认证」
- 规则总数 46 → **62**（红 35 / 黄 27）
- 五条业务线拆分为独立参考文档 `references/business-lines.md`

## [1.0.0] - 2026-12-04

### Added
- 单文件工作台 `assets/workbench.html`：46 条规则、四步流程（录入 → 查核 → 人工审核 → 归档）
- 风险得分与四级结论（放行 / 带条件放行 / 缓做 / 禁行）
- 报告打印、JSON 与 CSV 三种导出
- 规则覆盖：车源 10、单证 7、资金 8、清关 4、平台 4、配件 4、渠道 5、物流 4
