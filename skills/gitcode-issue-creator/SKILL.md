---
name: gitcode-issue-creator
description: >-
  基于 GitCode MCP 在指定仓库创建 Issue（缺陷或需求）。适用于用户要求提 Issue、新建缺陷单、
  Bug 报告、需求单，或需要按社区模板填写并调用 gitcode_create_issue 时使用。用户须明确提供目标仓库。
---

# GitCode Issue 创建

通过 GitCode MCP 在目标仓库创建 Issue。**创建前必须确认 `owner/repo`**，不得凭当前工作区或猜测选仓。

## 前置条件

- GitCode MCP 已启用；**调用 MCP 前**先读取 `gitcode_create_issue` 的 schema
- 环境已设置 `GITCODE_TOKEN`
- 用户已提供或可唯一解析出 **`owner`** 与 **`repo`**

## 工作流

| 阶段 | 说明 |
|------|------|
| 1 | 确认目标仓库（必填） |
| 2 | 确认 Issue 类型（缺陷 / 需求） |
| 3 | 确认 Issue 标题 |
| 4 | 按对应模板组装 body |
| 5 | 展示 title 与 body，等待用户确认 |
| 6 | 调用 `gitcode_create_issue` |
| 7 | 返回 Issue 链接与编号 |

### 1. 确认目标仓库（门禁）

用户须以以下任一形式提供仓库，**缺一不可时再向用户询问**：

| 形式 | 示例 |
|------|------|
| `owner/repo` | `myorg/myproject` |
| 完整 URL | `https://gitcode.com/owner/repo/issues` 或仓库主页 URL |

无法唯一确定 `owner`、`repo` 时：**停止**，请用户补充，勿开始填模板或调用 MCP。

### 2. 确认 Issue 类型

先确定 Issue 类型，再选对应正文模板：

| 类型 | 平台 Issue 类型 | 选用模板 |
|------|-----------------|----------|
| **缺陷** | 缺陷 / Bug | [缺陷模板](#缺陷模板) |
| **需求** | 需求 / Requirement | [需求模板](#需求模板) |

用户未说明时，根据意图判断（报 bug → 缺陷；新功能/增强 → 需求），**创建前请用户确认类型**。

### 3. 确认 Issue 标题

标题须符合所选模板中的「注意事项」：

- **缺陷**：Issue 类型设为 **缺陷 / Bug**；标题在中括号内写功能模块，例如 `【应用市场】XXX信息显示不正确`
- **需求**：Issue 类型设为 **需求 / Requirement**；标题例如 `【需求】XXXXX`；有明确时间诉求时在平台上选择 **里程碑 / Milestone**

若用户未给标题，根据简述协助拟定，**创建前请用户确认**。

### 4. 组装 body

按 **§2 确定的类型**，使用下方对应模板填写各节；用户已提供的信息填入对应段落，缺失项向用户追问或留空并标注待补充。

### 5. 展示并确认（调用 MCP 前门禁）

**不得**在未展示并获得用户确认前调用 `gitcode_create_issue`。

在对话中完整展示拟提交内容，至少包含：

- 目标仓库：`owner/repo`
- Issue 类型：缺陷 / 需求
- **标题**（完整字符串）
- **正文**（组装后的 Markdown，与 MCP `body` 一致）

请用户确认或提出修改；用户确认后再进入 §6。用户要求修改时，回到 §3～§4 更新后再次展示。

### 6. 创建 Issue

```
CallMcpTool: gitcode-mcp / gitcode_create_issue
  {
    owner: <owner>,
    repo: <repo>,
    title: <Issue 标题>,
    body: <按模板组装的 Markdown>
  }
```

> 参数名以 MCP descriptor 为准。

### 7. 收尾

- 向用户返回 Issue URL 与 issue 编号
- 提醒用户在 GitCode 页面上确认 **Issue 类型**（缺陷 / 需求）及需求类 Issue 的 **里程碑**（若适用；平台 API 未设置时由用户在页面补全）

---

## 缺陷模板

```markdown
### 环境信息/ Environment
 
### 问题简述/ Brief Description
 
### 问题详情&复现步骤 / Details & Reproduction Steps
 
### 期望结果/ Expected Results
 
### 实际结果/Actual Results
 
```

**填写说明（缺陷）**
- 如果与环境无关，可以在环境信息写 “--”
- 问题简述1-3句概括、详情可在「问题详情&复现步骤」中罗列
- 期望与实际结果成对

---

## 需求模板

```markdown
### 需求描述/ Description
<1～3 句话说明 Issue 的问题>
 
### 需求价值：关键竞争力/ Value: Key Competitive Advantage
 
### 需求类型：新增/增强/继承 /Requirement Type: New/Enhancement/Inheritance
 
### 特性约束：兼容性要求或其他限制性约束或NA/ Property Constraints: Compatibility requirements or other restrictive constraints or NA
 
### 交付个人或团队：如团队、SIG等/ Delivery organization: such as teams, SIGs, etc.
```

**填写说明（需求）**

- 「需求描述」写背景与使用场景
- 「需求描述」以外的章节，如果不明确可以留空