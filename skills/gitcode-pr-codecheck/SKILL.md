---
name: gitcode-pr-codecheck
description: >-
  修复当前仓库的 PR 门禁 CodeCheck 问题。在业务仓库中运行 Node.js 脚本打开 GitCode PR「门禁检查」页并保存渲染后 HTML，提取 CodeCheck 条目，随后在代码库中按条修复。
  当用户提到 PR 门禁、CodeCheck、/pull/*/check、build job failed、流水线静态检查失败时使用。
---

# GitCode PR 门禁 CodeCheck 采集与修复

在**目标业务仓库**工作区中：确定检查页 URL → 运行 **`save_gitcode_check_html.js`**（Playwright 拉页写入 HTML）→ 运行 **`extract_codecheck_from_html.js`**（Node 内置模块解析 JSON）→ 按条目本地修改并自证。**不依赖 MCP**，需本机 **Node.js 18+** 与 Playwright 管理的 Chromium（登录场景见下）。

## 前置条件

- **工作目录**：待修复代码所在的 git 仓库根目录（与 PR 对应）。
- **检查页 URL**：格式 `https://gitcode.com/<owner>/<repo>/pull/<IID>/check`，由用户提供，或由 `git remote get-url`（优先 `upstream`）与 PR 编号拼接。
- **Node.js**：建议 18+。抓取脚本依赖 **`playwright`**（见 `scripts/package.json`）；解析脚本仅用 Node 内置模块。
- **一次性环境准备（技能内 `scripts/` 目录）**：

```bash
cd /path/to/openfuyao-powers/skills/gitcode-pr-codecheck/scripts
npm install
npx playwright install chromium
```

```powershell
cd \path\to\openfuyao-powers\skills\gitcode-pr-codecheck\scripts
npm install
npx playwright install chromium
```

  宿主若为 **openEuler** 等，Chromium 可能需系统库（如 `mesa-libgbm`、`alsa-lib`）；缺库时报错再按需安装。
- **产出路径**：HTML 与 `codecheck-report.json` 写在**当前业务项目目录**；`-o`/`-i` 指向项目内路径。勿把产物默认写到 skill 目录、`~/.cursor`；误写 `/tmp` 须在收尾删掉。
- **认证**：必须以登录态浏览时，`save_gitcode_check_html.js` 使用 **`--headed`** 手动登录后再保存。

## 1. 采集页面 HTML（Node.js + Playwright）

在**业务仓库根**执行（替换脚本路径为你的插件克隆位置）：

```bash
CHECK_URL="https://gitcode.com/owner/repo/pull/42/check"
node /path/to/openfuyao-powers/skills/gitcode-pr-codecheck/scripts/save_gitcode_check_html.js \
  --url "$CHECK_URL" \
  -o gitcode-pr-check.html
```

```powershell
$CHECK_URL = "https://gitcode.com/owner/repo/pull/42/check"
node C:\path\to\openfuyao-powers\skills\gitcode-pr-codecheck\scripts\save_gitcode_check_html.js `
  --url $CHECK_URL `
  -o gitcode-pr-check.html
```

可选参数：

| 参数 | 说明 |
|------|------|
| `--headed` | 有头浏览器，便于登录 |
| `--timeout <ms>` | 导航超时，默认 `120000` |
| `--wait-after <ms>` | `networkidle` 后再等待，默认 `8000` |
| `-o <path>` | 输出 HTML，默认 `gitcode-pr-check.html` |

脚本会滚动到底部再写入 `page.content()`。**勿用**纯 `curl` 拉 SPA 壳页面。

## 2. 生成 JSON 报告（必须用脚本）

```bash
node /path/to/openfuyao-powers/skills/gitcode-pr-codecheck/scripts/extract_codecheck_from_html.js \
  -i gitcode-pr-check.html \
  -o codecheck-report.json
```

```powershell
node C:\path\to\openfuyao-powers\skills\gitcode-pr-codecheck\scripts\extract_codecheck_from_html.js `
  -i gitcode-pr-check.html `
  -o codecheck-report.json
```

- **`codecheck-report.json`**：`summary`、`issue_count`、`issues[]`（`severity`、`rule`、`file`、`line`、`detail` 等），详见 [reference.md](reference.md)。
- stderr：`summary=yes/no` 与条目数。

## 3. 按报告逐项修复

1. 使用 **TodoWrite** 按条或按文件拆解任务。
2. 每条先**阅读代码上下文**再结合 `detail` 判断：需修复、可缓修（见测试代码）、或误报（见下节）；按结论做最小变更或刻意不改。
3. 在目标仓库运行与门禁一致的本地检查（若项目有约定命令则用之）。
4. 结束前简要说明修改与报告条目的对应关系；若有**未改条目**，须写明原因类别（测试代码酌情 / 误报 / 其它）及具体说明，禁止静默跳过。

### 测试代码（可酌情不修改）

若报告中的 `file` 是测试文件内，可结合报告中的 **severity**（如致命 / 严重 / 一般）与**修改复杂度**决定：修、拆 PR 后续跟进、或在结论中说明后暂不修改（**须写入交付说明**，避免 silent skip）。

**识别参考（命名与目录惯例，按仓库实际可微调）：**

| 语言 | 常见测试命名 / 位置 |
|------|---------------------|
| **Go** | `*_test.go`；有时为集成测试的 `*_integration_test.go`；`testdata/` 一般为数据目录（非源码逻辑） |
| **JS/TS** | `*.test.ts`、`*.test.js`、`*.spec.ts`、`*.spec.js`；目录 `__tests__/`；常见 `*.e2e.*`、`*.integration.*`（具体以后缀约定为准） |
| **Python** | `test_*.py`、`*_test.py`；包 `tests/` 或 `test/` 下模块 |

**处理原则（概要）：**

- **致命、版权/许可证、明确违规或安全类**：即使落在测试文件，**仍应优先处理**，除非平台或项目文档明确豁免。
- **严重**：默认应修；若仅为测试夹具里的风格问题且改动面大，可评估是否在说明风险后缓修。
- **一般 / 警告**且修复成本高（例如大规模拆函数、仅为复杂度阈值）：可记录为「已知 / 建议后续」并写清理由；若会导致测试难读或与框架写法冲突，与用户或评审约定后再动。

### 误报（确认后可不修改，须说明）

CodeCheck **可能存在误报**（静态规则无法理解业务语义、跨文件契约、合法的框架/生成代码模式等）。若在对应 `file`/`line` 处**结合实际代码与控制流研判后**，可明确结论为工具误判或规则不适用：

- **可以不修改源码**以迎合该条报告。
- **必须在交付说明（或 PR 描述 / 评审回复）中单列写明**：是哪一条（规则名 + 路径 / 行号 + 摘录 `detail`）、**为何认定为误报**（一句到数句可复核的理由）、若适用可补充是否建议后续向平台报 issue、或使用项目允许的抑制方式（若以团队规范为准）。

误报判定应谨慎：**致命 / 许可证与版权类**默认按真阳性处理；仅在确有依据时再判误报并与评审对齐。

## 4. 清理

修改结束后**删除本流程产生的临时文件**，避免把抓取产物留在业务仓库或误提交：

- **必删**：`gitcode-pr-check.html`、`codecheck-report.json` 无需留档，一并删除。
- 若误将副本写到 `/tmp` 等目录，一并删除。

## 5. 提交并推送 origin

1. `git status` 确认仅包含预期变更；**不要**把已删除的临时文件路径误加入暂存区。
2. `git add` 所需文件后执行提交，提交说明固定为下文单行内容：

   ```bash
   git commit -m "fix: codecheck"
   ```

3. **禁止**在提交信息或 message body 中加入 **`Co-authored-by:`**（以及任何类似共作者尾注）；勿使用会自动注入该尾注的提交模板或 hook。若环境里的 `prepare-commit-msg` 等会追加共作者，应在本流程中改用不触发该逻辑的提交方式，或显式覆盖为仅上述 `-m` 单行。
4. 推送到 PR 的源分支，可以通过 `mcp__gitcode-mcp__gitcode_get_pull_request` 工具从当前 PR 信息中提取：

   ```bash
   git push origin <branch>
   ```

## 限制

- HTML 抓取依赖 GitCode 前端行为；解析依赖当前 DOM 类名（见 [reference.md](reference.md)），改版后可能需要调 `wait-after`、滚动策略或正则。
- 本流程不替代远端 CI；以后台流水线结果为准。
