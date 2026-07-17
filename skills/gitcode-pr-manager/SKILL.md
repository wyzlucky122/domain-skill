---
name: gitcode-pr-manager
description: >-
  基于 GitCode MCP 为 openFuyao 组织仓库创建、同步和维护 Pull Request。适用于用户要求创建 PR、提交 PR、
  推送分支并开 PR，或在后续提交后需要更新已有 PR 标题/正文时使用。
---

# GitCode PR 创建与同步

在本地分支已 commit 并 push 到 fork 后，通过 GitCode MCP 向 upstream 创建 PR；若同一 `head` / `base` 已存在 open PR，则同步该 PR 的标题和正文。

## 前置条件

- 当前工作区是 git 仓库，且维护两个 remote：
  - `origin` — 个人 fork（推送源分支）
  - `upstream` — 主仓（PR 目标仓库）
- GitCode MCP 已启用；**调用 MCP 前**先读取工具 schema，勿凭猜测传参
- 环境已设置 `GITCODE_TOKEN`
- 待合并变更已 push 到 `origin` 对应分支

## 工作流

| 阶段 | 说明 |
|------|------|
| 1 | 确认分支、base、目标仓库（owner/repo） |
| 2 | 统计 commit 数与变更范围，决定是否 squash |
| 3 | 检测是否已有同源分支 open PR，决定创建模式或同步模式 |
| 4 | 组装并校验 title / body（见 `pr-template.md`） |
| 5 | 展示 title、body 与模板校验结果，等待用户确认 |
| 6 | 创建模式调用 `gitcode_create_pull_request`；同步模式调用 `gitcode_update_pull_request` |
| 7 | 返回 PR 链接；按需触发 `gitcode-pr-review` |

### 1. 确认 PR 上下文

从用户输入或当前仓库推断：

- `upstream_owner` / `upstream_repo` — PR 目标（通常来自 `git remote get-url upstream`）
- `fork_owner` / `fork_repo` — 个人 fork（通常来自 `origin`）
- `head` — 已 push 的源分支名。**跨仓场景**（`fork_owner/repo` ≠ `upstream_owner/repo`）须使用 `fork_owner:branch` 格式
- `base` — 目标分支（默认主分支；用户指定时以用户为准）

### 2. 统计 commit 数与变更范围

```bash
git fetch upstream
git rev-list --count upstream/<base>..HEAD
git log --oneline upstream/<base>..HEAD
git diff --stat upstream/<base>..HEAD
git diff --name-only upstream/<base>..HEAD
```

- **1 个 commit**：`squash` 可不传
- **大于 1**：创建 PR 时传 `squash: true`，并填写 `squash_commit_message`
- 展示 commit 列表、diff stat、变更文件列表，提示用户确认 PR 是否符合单一职责：一个 PR 只解决一个问题或实现一个功能，避免混合多个不相关修改

### 3. 检测已有 PR

在组装最终 PR 内容前，先判断是否已经存在同一源分支的 open PR：

1. 若用户提供 `pull_number`，调用 `gitcode_get_pull_request` 获取现有 PR，进入同步模式。
2. 若用户未提供 `pull_number`，调用 `gitcode_list_pull_requests` 查询目标仓库 open PR，并尝试匹配同一 `head` / `base`：
   - 同仓 PR 匹配 `head == <branch>` 且 `base == <base>`
   - 跨仓 PR 匹配 `head == <fork_owner>:<branch>` 或 PR 详情中的源仓库/源分支与当前上下文一致
3. 若找到唯一匹配 PR，进入同步模式。
4. 若找到多个候选 PR，展示候选列表并请用户选择，不得猜测。
5. 若未找到匹配 PR，进入创建模式。

同步模式下必须读取现有 PR 的 `title`、`body`、`pull_number` 和 URL，用于后续展示差异与更新。

### 4. 组装 title / body

先读取同目录下的 [`pr-template.md`](pr-template.md)，按其中的标题规范、正文规范和默认模板组装并校验 `title`、`body`；同时确定 `issue`、`squash`、`close_related_issue` 等可选 MCP 参数。

若缺少 Issue、测试说明、发布说明或其他模板必填信息，先提示用户补齐；只有用户明确说明特殊豁免时，才允许继续。

若处于同步模式，优先保留现有 PR 正文中的人工补充内容：

- 如果现有 PR 正文包含 `<!-- codex-pr-summary:start -->` 与 `<!-- codex-pr-summary:end -->`，只替换这两个标记之间的内容。
- 如果现有 PR 正文没有上述标记，但结构符合 `pr-template.md`，可重新生成完整正文；展示时必须明确说明将整段更新。
- 如果现有 PR 正文包含明显的人工补充且没有标记，优先生成带标记的新正文草案，并请用户确认是否覆盖或手动合并。
- 不得静默覆盖 Reviewer 评论、用户手动补充的备注或非模板内容。

### 5. 展示并确认（调用 MCP 前门禁）

**不得**在未展示并获得用户确认前调用 `gitcode_create_pull_request` 或 `gitcode_update_pull_request`。

展示内容必须与即将传入 MCP 的参数一致，至少包含：

- PR 目标：`owner/repo`
- 分支关系：`head` → `base`
- 变更范围：commit 数、commit 列表、diff stat、变更文件列表
- 操作模式：创建新 PR / 同步已有 PR
- 同步模式下的现有 PR：`pull_number`、URL、当前 `title`
- PR 内容：完整 `title` 与完整 `body`
- 同步模式下的差异摘要：标题是否变化、正文更新范围（AI 标记区 / 整段正文）、是否保留人工内容
- 校验与自查：标题、正文、Commit 规范、Issue 关联、单一职责、测试/文档/发布说明
- 关键选项：`fork_path`、`issue`、`squash`、`squash_commit_message`、`close_related_issue`、`prune_source_branch`

请用户确认或提出修改；用户确认后再进入 §6。用户要求修改时，更新后再次展示。

> 由 `design2code`、`gitcode-issue-fixer` 等 skill 调用本 skill 时，**仍须**在本 skill 内完成上述展示与确认，调用方勿跳过直接要求调 MCP。

### 6. 创建或同步 PR

创建模式：

```
CallMcpTool: gitcode-mcp / gitcode_create_pull_request
  {
    owner: <upstream_owner>,
    repo: <upstream_repo>,
    title: <见 pr-template.md>,
    head: <源分支名>（跨仓时使用 `fork_owner:branch` 格式）,
    base: <目标分支>,
    body: <见 pr-template.md>,
    fork_path: "<fork_owner>/<fork_repo>",
    prune_source_branch: true,
    close_related_issue: false
  }
```

同步模式：

```
CallMcpTool: gitcode-mcp / gitcode_update_pull_request
  {
    owner: <upstream_owner>,
    repo: <upstream_repo>,
    pull_number: <existing_pull_number>,
    title: <见 pr-template.md>,
    body: <见 pr-template.md 或保留人工内容后的合并正文>,
    close_related_issue: false
  }
```

> 参数名与可选项以 MCP descriptor 为准。

### 7. 收尾

- 创建模式：向用户返回 PR URL 与 `pull_number`
- 同步模式：向用户返回已同步的 PR URL、`pull_number` 和更新摘要
- 调用方要求评审时，由调用方触发 `gitcode-pr-review`（本 skill 默认不自动评审）

---

## 被其他 Skill 调用

其它 skill（如 `design2code`、`gitcode-issue-fixer`）在 **commit 已 push** 后，使用 `Skill` 工具调用本 skill，**只传入该场景个性化的 title / head / base / body 及可选 MCP 字段**；分支统计、已有 PR 检测、squash 判定、正文确认与 `gitcode_create_pull_request` / `gitcode_update_pull_request` 调用由本 skill 统一执行，调用方勿重复实现。

```
Skill: gitcode-pr-manager
```

**调用方需提供**

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | PR 标题 |
| `head` | 是 | 已 push 到 origin 的源分支；跨仓（fork ≠ upstream）时须使用 `fork_owner:branch` 格式 |
| `base` | 是 | 目标分支 |
| `body` | 是 | PR 正文（Markdown；调用方按场景模板组装） |
| `pull_number` | 否 | 已知需要同步的 PR 编号；传入后直接进入同步模式 |
| `issue` | 否 | 同仓关联 Issue 时传 `gitcode_get_issue.id` |
| `close_related_issue` | 否 | 默认 `false` |
| `prune_source_branch` | 否 | 默认 `true` |
| `squash` / `squash_commit_message` | 否 | 通常省略，由本 skill 按 commit 数自动决定 |

**返回**：PR URL、`pull_number`、操作模式（created/updated）；失败时返回错误信息供调用方处理。

---

## PR 模板规范

创建或同步 PR 时必须先读取同目录下的 [`pr-template.md`](pr-template.md)，并按其中的 `PR 标题规范`、`PR 正文规范`、`AI 可维护区域`、`默认正文模板` 组装和校验 `title`、`body`。

## 可选 MCP 参数

| 参数 | 默认 | 说明 |
|------|------|------|
| `fork_path` | 从 `origin` 解析 | 跨仓 PR 必填，格式 `owner/repo` |
| `issue` | 不传 | Issue 与 upstream 同仓时传入 Issue Id |
| `close_related_issue` | `false` | 仅用户明确要求合并后关闭 Issue 时设为 `true` |
| `prune_source_branch` | `true` | 用户要求保留源分支时设为 `false` |
| `squash` | 按 commit 数 | 大于 1 个 commit 时传 `true` |
| `squash_commit_message` | 与 PR 标题一致 | 多 commit 且开启 squash 时建议填写 |
