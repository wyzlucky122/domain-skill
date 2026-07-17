# GitCode PR 模板规范

## PR 标题规范

PR 标题使用以下格式：

```text
<type>[optional scope]: <description>
```

`type` 仅允许以下类型：

| type | 说明 |
|------|------|
| `feat` | 新功能 |
| `fix` | 修复缺陷 |
| `docs` | 文档更新 |
| `style` | 代码格式调整（不影响功能） |
| `refactor` | 代码重构 |
| `perf` | 性能优化 |
| `test` | 测试相关 |
| `chore` | 构建过程或辅助工具变动 |
| `ci` | CI 配置变更 |
| `build` | 构建系统或外部依赖变更 |

标题描述要求：

- 使用现在时态/祈使句，如 `fix`，避免 `fixed` 或 `fixes`
- 描述首字母小写
- 不以句号结尾
- 简洁明确，说明 PR 的主要内容或提交目的

## PR 正文规范

- 必填章节：`问题背景`、`PR 类型`、`关联 Issue`、`变更内容`、`测试验证`、`备注`

`PR 类型` 使用 openFuyao 官方 `/kind` 标签，允许值：

- `/kind bug`：修复问题
- `/kind feature`：实现需求
- `/kind documentation`：文档更新
- `/kind task`：其他任务

`PR 类型` 与标题 type 不是同一维度。可按以下规则建议选择，但不要强制等同：

- `fix` 通常对应 `/kind bug`
- `feat` 通常对应 `/kind feature`
- `docs` 通常对应 `/kind documentation`
- `style`、`refactor`、`perf`、`test`、`chore`、`ci`、`build` 通常对应 `/kind task`

`关联 Issue` 原则必填。每个 PR 必须关联问题单、需求单或其他相关 Issue；如果没有相关 Issue，应提示用户先创建 Issue。只有用户明确说明特殊豁免时，才允许填写 `N/A`。同仓关联 Issue 时，可传 MCP 参数 `issue`；只有用户明确要求合并后关闭 Issue 时，才设置 `close_related_issue: true`。

`变更内容` 必须包含：

- `变更描述`：清晰说明 PR 的目的和内容，使用 1、2、3 点式罗列主要变更，并说明动机和背景
- `发布说明`：无用户影响填写 `NONE`；有用户影响时详细描述变更内容；如需用户操作，必须包含 `action required`

`测试验证` 必须列出已执行的验证；未执行或不适用的检查项必须说明原因。

创建 PR 前必须由 AI 执行官方自查项校验，并在调用 MCP 前展示校验结果：

- Commit 信息符合规范
- PR 标题清晰准确
- 关联了正确的 Issue
- 代码变更单一专注
- 测试用例完备或已说明不适用原因
- 文档已更新或已说明不适用原因
- 发布说明填写完整

上述自查结果只在对话确认阶段展示，不写入 PR 正文模板。

`备注` 用于填写其他需要说明的内容；无补充时填写 `N/A`。

## AI 可维护区域

为支持 PR 创建后的后续同步，默认正文必须包含以下边界标记：

```markdown
<!-- codex-pr-summary:start -->
... 由 gitcode-pr-manager 自动生成和同步的内容 ...
<!-- codex-pr-summary:end -->
```

规则：

- 标记内内容可由 `gitcode-pr-manager` 根据最新 commit 与 diff 重新生成。
- 标记外内容视为用户或 Reviewer 的人工补充，除非用户明确确认，不得覆盖。
- 同步已有 PR 时，若正文包含完整标记，只替换标记内内容。
- 同步已有 PR 时，若正文没有标记，必须展示将要更新的范围，并获得用户确认后再调用 `gitcode_update_pull_request`。
- 标记内仍必须满足正文必填章节要求：`问题背景`、`PR 类型`、`关联 Issue`、`变更内容`、`测试验证`、`备注`。

## 默认正文模板

调用方未指定专用结构时，使用以下模板组装 `body`：

```markdown
<!-- codex-pr-summary:start -->
## 问题背景
<简述问题/需求的出现背景以及内容变更的必要性>

## PR 类型
</kind bug / /kind feature / /kind documentation / /kind task>

## 关联 Issue
<Issue URL 或 #xxx；原则上必填。特殊豁免时填写 N/A 并说明原因>

## 变更内容

### 变更描述
1. <变更点1>
2. <变更点2>
3. <变更点3>

### 发布说明
<NONE / 详细描述用户影响 / action required: 需要用户执行的操作>

## 测试验证
- <已执行的测试或验证>
- <未执行项及原因>

## 备注
<N/A 或其他相关说明>
<!-- codex-pr-summary:end -->
```
