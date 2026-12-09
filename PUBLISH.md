# 发布到 GitHub

当前目录已经是一个可直接推送的仓库内容（不含 `.git`）。下面两种方式二选一。

---

## 方式 A：命令行（推荐）

```bash
# 1. 进入目录
cd car-export-risk-control

# 2. 初始化并提交
git init
git add .
git commit -m "feat: 汽车出口风控工作台 v1.1（62 条规则）"

# 3. 在 GitHub 新建空仓库 car-export-risk-control，不要勾选 README/LICENSE
git branch -M main
git remote add origin https://github.com/tindoreal/car-export-risk-control.git
git push -u origin main
```

> 本机当前没有安装 git（`git --version` 报错）。装一个：<https://git-scm.com/download/win>，或用下面的方式 B。

## 方式 B：网页上传（不用装 git）

1. GitHub → **New repository** → 名称 `car-export-risk-control` → Public → 不勾任何初始化文件 → Create
2. 进入空仓库 → **uploading an existing file**
3. 把本目录**里面的所有内容**（不是外层文件夹）拖进去 → Commit
4. `.github/workflows/ci.yml` 会随之上传，Actions 自动跑一次校验

---

## 仓库设置建议

**Description**（直接复制）：

```
62 条红线规则 · 单文件离线的汽车出口风控工作台 · 可作 Agent Skill 使用
```

**Topics**：

```
automotive  export  risk-management  compliance  china  trade  single-file  agent-skill  claude-skill  html
```

**About 里勾选**：Releases、Packages（可选）。

---

## 发一个 Release

1. 仓库右侧 **Releases** → **Create a new release**
2. Tag：`v1.1.0`，Title：`v1.1.0 物流风控 20 条`
3. 描述直接粘 `CHANGELOG.md` 里 1.1.0 那一段
4. 附件可上传打包好的 `car-export-risk-control.zip`（方便不用 git 的人下载）
5. Publish

---

## 发布后自检

- [ ] 首页 README 正常渲染（徽章、表格、锚点跳转）
- [ ] Actions 里 `check-rules` 是绿色
- [ ] 点 `assets/workbench.html` → Raw → 另存为 → 双击能打开
- [ ] `SKILL.md` 在仓库根目录，frontmatter 的 `name` 与仓库名一致

---

## 后续维护

| 场景 | 做什么 |
|---|---|
| 加一条规则 | 改 `references/rules.md` → 改 `assets/workbench.html` → 改 `scripts/check-rules.mjs` 的 `EXPECTED_*` → 跑校验 |
| 改阈值 | 先改 `references/thresholds.md`，再同步 HTML 与 rules.md |
| 发新版 | 更新 `CHANGELOG.md` → 打 tag → Release |

> 想让别人一眼看懂这东西的价值：Release 描述里放一句真实场景，比如"电放提单但只收到 20% 预付款——这条规则拦下过一次 380 万的单子"。比讲功能有用。
