#!/usr/bin/env node
/**
 * 校验规则库与文档是否一致。
 * 运行：node scripts/check-rules.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8").replace(/\r\n/g, "\n");

const EXPECTED_TOTAL = 62;
const EXPECTED_BY_CAT = {
  车源: 10, 物流: 20, 单证: 7, 资金: 8,
  清关: 4, 平台: 4, 配件: 4, 渠道: 5,
};
const REQUIRED_FIELDS = ["id", "cat", "lvl", "ref", "when", "t", "d", "fix"];

const errors = [];
const fail = (m) => errors.push(m);

// ---------- 1. 从 HTML 里取出 RULES ----------
let RULES = [];
try {
  const html = read("assets/workbench.html");
  const a = html.indexOf("const RULES = [");
  const b = html.indexOf("/* =========================================================\n   2.");
  if (a < 0 || b < 0 || b < a) throw new Error("找不到 RULES 数组边界，HTML 结构可能被改动");
  RULES = eval(html.slice(a, b).trim() + "\nRULES");
} catch (e) {
  fail(`解析 workbench.html 失败：${e.message}`);
}

if (RULES.length !== EXPECTED_TOTAL) {
  fail(`规则总数 ${RULES.length}，期望 ${EXPECTED_TOTAL}`);
}

// ---------- 2. 字段完整性 ----------
const byCat = {};
for (const r of RULES) {
  for (const f of REQUIRED_FIELDS) {
    if (r[f] === undefined || r[f] === "") fail(`${r.id || "?"} 缺少字段 ${f}`);
  }
  if (!["red", "amber"].includes(r.lvl)) fail(`${r.id} 等级非法：${r.lvl}`);
  if (typeof r.when !== "function") fail(`${r.id} when 不是函数`);
  byCat[r.cat] = (byCat[r.cat] || 0) + 1;
}

// ---------- 3. 编号唯一 ----------
const ids = RULES.map((r) => r.id);
const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
if (dup.length) fail(`编号重复：${[...new Set(dup)].join(", ")}`);

// ---------- 4. 分类配额 ----------
for (const [cat, n] of Object.entries(EXPECTED_BY_CAT)) {
  if ((byCat[cat] || 0) !== n) fail(`分类「${cat}」有 ${byCat[cat] || 0} 条，期望 ${n}`);
}
for (const cat of Object.keys(byCat)) {
  if (!(cat in EXPECTED_BY_CAT)) fail(`出现未知分类「${cat}」`);
}

// ---------- 5. 与 references/rules.md 对齐 ----------
let md = "";
try {
  md = read("references/rules.md");
  const missing = ids.filter((id) => !new RegExp(`\\|\\s*${id}\\s*\\|`).test(md));
  if (missing.length) fail(`rules.md 缺少这些规则：${missing.join(", ")}`);
} catch (e) {
  fail(`读取 references/rules.md 失败：${e.message}`);
}

// ---------- 6. 阈值文档存在 ----------
try {
  read("references/thresholds.md");
} catch {
  fail("缺少 references/thresholds.md");
}

// ---------- 7. 工作台内联脚本语法 ----------
try {
  const html = read("assets/workbench.html");
  const m = html.match(/<script>([\s\S]*)<\/script>/);
  if (!m) throw new Error("找不到 <script> 块");
  new Function(m[1]); // 只解析不执行
} catch (e) {
  fail(`workbench.html 内联脚本语法错误：${e.message}`);
}

// ---------- 输出 ----------
const red = RULES.filter((r) => r.lvl === "red").length;
const amber = RULES.length - red;

if (errors.length) {
  console.error(`\n✗ 校验失败，共 ${errors.length} 个问题：\n`);
  errors.forEach((e, i) => console.error(`  ${i + 1}. ${e}`));
  process.exit(1);
}

console.log("✓ 规则库校验通过");
console.log(`  总数 ${RULES.length}（红 ${red} / 黄 ${amber}）`);
console.log("  分类：" + Object.entries(byCat).map(([k, v]) => `${k} ${v}`).join(" · "));
console.log("  与 references/rules.md 一致");
