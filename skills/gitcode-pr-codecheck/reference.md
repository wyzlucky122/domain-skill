# GitCode PR CodeCheck 技能 — 参考

## 页面 DOM（当前 GitCode 前端）

经 `https://gitcode.com/openFuyao/InferNex/pull/118/check` 采样：

- 失败汇总正文含 `build job failed` 与括号内 `N error`、`M warning`（全角括号常见）。
- 每条问题为相邻三块：
  - `class` 含 `failed-job-list__item__title`
  - `class` 含 `failed-job-list__item__path`
  - `class` 含 `failed-job-list__item__message`

`extract_codecheck_from_html.js` 用正则按上述顺序匹配；若前端改为嵌套结构或 class 命名变更，需重采 HTML 并更新脚本中的 `ITEM_SEGMENT_RE`。

## 脚本与依赖

| 文件 | 作用 | 依赖 |
|------|------|------|
| `save_gitcode_check_html.js` | Chromium 访问检查页，保存 `page.content()` | `package.json` 中的 `playwright`；需 `npx playwright install chromium` |
| `extract_codecheck_from_html.js` | HTML → CodeCheck JSON | 仅 Node.js 内置模块 |

建议在 `skills/gitcode-pr-codecheck/scripts/` 下执行 `npm install`，避免污染全局 Node 环境。

## 收尾与提交

- **临时文件**：删除整页 HTML、按需删除 `codecheck-report.json`，勿提交进业务仓库（详见 SKILL 第 4 节）。
- **提交与推送**：修复落地后按 SKILL **第 5 节**：`git commit -m "fix: codecheck"`（**勿含** `Co-authored-by`），再 `git push origin HEAD`。

## 条目处理

- 确认为**误报**或**测试代码**等而**不修改**时，须在交付说明中写明规则、位置与理由；详见 SKILL 第 3 节。
