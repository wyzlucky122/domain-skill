---
name: design2code
description: >-
  openFuyao 端到端编码实现技能。从 solution-design 输出的方案设计文档出发，按 Story 依赖顺序完成全流程：
  解析文档提取 Story 序列 → 双 Agent 协作编码（Coder/Reviewer 各为真正独立子上下文，通过 Agent 工具 spawn）
  → 人在回路评审确认 → commit + PR 创建（GitCode MCP）→ 等待合入后继续下一个 Story。同时创建并维护提供
  Roadmap，用于持久化存储工作总览、当前开发进度、执行日志的那等信息。
---

# design2code — 从方案设计到代码的端到端工作流

## When to Use

- 用户提供了 `solution-design` skill 输出的方案设计 Markdown 文档，或自行提供了明确开发计划分解
- 需要按 Story 逐一完成代码变更与验证，并通过 PR 合入

## 前置条件

- 当前工作区是 git 仓库，维护两个 remote：
  - `origin`：个人 fork（推送代码目标）
  - `upstream`：主仓库（PR 目标，Issue 所在仓库）
- 环境变量 `GITCODE_TOKEN` 已配置（用于 GitCode MCP 操作）

## 时间获取约束

- 涉及时间展示或写入（如 `创建时间`、`完成时间`、日志 `timestamp`）时，必须通过命令获取准确当前时间（例如 `date '+%Y-%m-%d %H:%M:%S %Z'`），禁止凭估计或沿用旧值。

---

## 顶层流程

```
输入：方案设计文档路径
  │
  ▼
阶段 1：解析文档，提取 Story 列表 + 依赖顺序
         → 创建 Roadmap
         → 评估已知信息是否足以支撑开发；若有缺口则列举并请用户补充（本地文件或链接）
         → 展示 Story 列表，等待用户确认
  │
  ▼
阶段 2：对每个 Story（按依赖顺序循环）
  ├─ 1.1  更新 Roadmap 中的当前 Story 状态
  ├─ 1.2  git sync + 建特性分支
  ├─ 1.3  编码循环（≤3 轮）
  │  ├─ 1.3.1 spawn Coder Agent 进行编码
  │  ├─ 1.3.2 Coder Agent 根据开发与验证操作清单进行验证
  │  ├─ 1.3.3 spawn Reviewer Agent 进行代码检视并展示评审报告
  │  └─ 1.3.4 停止，等待用户意见输入：[接受 | 继续修改 | 手动指导]，在进入下一轮循环
  ├─ 1.4  输出阶段总结，创建 commit 并推送
  ├─ 1.5  调用 gitcode-pr-creator 创建 PR
  └─ 1.6 待用户确认 PR 合入后 → GitCode MCP 验证 → 进入下一个 Story
  │
  ▼
阶段 3：完成总结
```

---

## 阶段 1：初始化

**产出目录（与其它技能统一）**：本技能写入磁盘的状态文件放在工作区 **`artifact/`**（若不存在则创建），与 requirement-decomposition、solution-design、ofep-converter 产出同目录层级。

### 1.1 创建 Roadmap

创建 Roadmap 文件，路径固定为 **`artifact/story-plan.md`**，使用以下模板：

```markdown

# <项目名称> Roadmap

## 特别注意

（创建时可留空；不强求首轮即写。执行各 Story 的后续步骤时，**必须**以本节为准；若与本 Skill 其它默认流程或措辞冲突，**以本节为优先**。）

## 基本信息
| 字段 | 内容 |
|------|------|
| 方案设计文档 | <文档路径> |
| 创建时间 | <YYYY-MM-DD HH:MM:SS> |
| 执行顺序 | S1 → S2 → ... |

## Story 总览

| Story | 名称 | 关联 SR | 关联 AR | 前置依赖 | 状态 | 分支名称 | PR 链接 | PR 状态 |
|-------|------|---------|---------|---------|------|---------|--------|--------|
| S... | <名称> | SR... | AR... | 无/S... | 已完成/进行中/待启动 | - | - | 未提交/待合入/已合入/ |

## 当前 Story: S... （每次处理新 Story 时更新此处）

### 下一操作: 待定

当主 Agent 恢复或继续时，首先读取本节确定下一步操作。

### 当前阶段检查表 (S<N>)

| 步骤 | 状态 |
|------|------|
| 2.2 git rebase + 建分支 | 待办 |
| 2.3-A spawn Coder Agent | 待办 |
| 2.3-B spawn Reviewer Agent | 待办 |
| 2.3-C 展示评审，等待用户决策 | 待办 |
| 2.4 git commit | 待办 |
| 2.5 询问用户是否创建 PR | 待办 |
| 2.6 等待 PR 合入 | 待办 |

## Story 列表

## 执行日志 

（创建时留空，后续根据补充内容）

### <timestamp> — 计划创建

### Story 编号：S... - <Story 标题>
#### 编码循环 - 第 N 轮
- **Coder 编码摘要**：
- **Coder 验收情况**：<已执行的验证操作与结果>
- **Reviewer 检视意见**：
- **用户决策**：
```

#### Roadmap 文档规范

- 固定路径：**`artifact/story-plan.md`**（与流水线其它产出同属 `artifact/`）
- 文首 **`## 特别注意`**：用于存放工作注意事项，或**覆盖**本 Skill 的默认行为（例如评审范围、提 PR 策略、分支命名等）。初建 Roadmap 时**不必**预填实质内容，本节可留空或仅保留占位说明；**生成 story-plan 并向用户展示后**，须**提示**用户：可随时编辑 `artifact/story-plan.md` 顶部「特别注意」追加约定，后续执行将自动遵守。
- 不需要添加到 git commit，也不要添加到 `.gitignore`;阻塞 checkout、rebase 等操作时，可以临时 stash/pop。

### 1.2 解析方案设计文档

读取用户提供的 Markdown 文件，提取以下结构（`solution-design` 标准输出格式），输出到 Roadmap 的 `## Story 列表` 段落：

**Story 定义块**（每个 Story 的锚点是 `### S<N>:` 标题）：
```
### S1: <Story 名称>
- **关联 SR**：SR...
- **关联 AR**：AR...
- **目标摘要**：...
- **开发与验证操作清单**：...
  1. ...
  2. ...
```

**实施排期**（排期表中的"前置依赖"列）：
```
| 阶段/迭代 | Story | 关联 SR | 关联 AR | 主要操作摘要 | 预计工时 | 前置依赖 |
```

### 1.3 开发资料完备性检查

根据**已读取的方案设计、Roadmap 中的 Story 列表**以及当前工作区内可获得的代码与文档，判断信息是否足以按「开发与验证操作清单」动手实现。

**建议核对维度（按需选用，不强求全写）**：

- Story 的操作清单是否缺路径、接口名、配置键、命令或验收步骤
- 是否依赖外部 API/CRD/Proto/版本说明而文中未给出
- 是否需对齐 Issue/PR/MR、其它设计章节或运行时环境说明
- 是否缺测试数据、Feature Gate、兼容性约定等影响实现或验证的条目

**若有缺口**：

1. **逐条列出**缺失项（写清缺口是什么、阻碍哪条 Story 或哪一步）。
2. **建议用户提供**：对应资料以**本地文档路径**或**可访问链接**形式均可；链接处使用合适工具抓取（如需 GitCode/GitHub Issue、在线文档或 MCP）。
3. 收到补充后重新读取并合并到上下文；**仍不足时可再列一轮**，直到可执行或用户明确表态在信息不全前提下继续（并记在 Roadmap 执行日志）。

**若已足够**：一句话确认资料已完备后进入下一步。

### 1.4 展示并确认

向用户展示解析到的 Story 列表、执行顺序和依赖关系；并**明确提示**：`artifact/story-plan.md` 文首 **`## 特别注意`** 可随时编辑，用于补充注意事项或覆盖本 Skill 默认行为，**后续执行（含 spawn Coder/Reviewer）须以该节为准**。等待确认后开始执行。

### 1.5 项目初始化

若当前工作区是从零开始编码的新项目，或方案设计要求创建一个全新的子项目/模块，进入 Story 实现前必须先完成项目初始化。

1. 先分析方案设计文档、Story 列表、目标技术栈和仓库现状，提出代码架构设计草案。草案至少包含：
   - 编程语言、构建工具、测试框架和必要运行时依赖
   - 顶层目录结构与核心模块职责
   - 配置文件、入口文件、测试目录和文档位置
   - 后续 Story 将落在哪些模块或路径中
2. 将代码架构设计草案展示给用户，明确询问是否同意。用户确认前，不创建项目文件，不进入 Story 实现循环。
3. 用户同意后，将确认版代码架构设计写入 `artifact/story-plan.md`，建议追加在当前 Story 列表之后或执行日志之前，标题为 `## 代码架构设计`。
4. 使用对应编程语言的初始化工具、包管理器、脚手架命令，或直接创建文件的方式，生成必备项目配置文件、入口文件、测试目录、源码路径和基础文档。
5. 初始化完成后，在 Roadmap 执行日志中追加记录，包含：用户确认的架构摘要、创建的关键文件/目录、执行过的初始化命令、验证结果和未解决问题（如有）。

若仓库已具备可用项目结构，则跳过本节，只在 Roadmap 执行日志中记录“沿用现有项目结构”。

---

## 阶段 2：Story 实现循环

### 2.0 遵守 story-plan 文首「特别注意」

在**进入阶段 2**、**切换 Story**、以及**每一轮** spawn Coder / Reviewer **之前**，读取 `artifact/story-plan.md` 中 **`## 特别注意`** 下当前有效正文（跳过仅占位、无实质约定的提示语时可视为「无附加约定」）。

- 若有实质内容：主 Agent 与 Coder/Reviewer **均须遵守**；与本 Skill 其它章节默认流程或措辞**冲突时，以「特别注意」为准**。
- 将本节内容**原文**（或用户事后认可的摘要，但不得删改约束含义）写入下文 Coder/Reviewer prompt 的 **`## story-plan 特别注意`** 字段；不得因篇幅而悄悄省略硬性要求。

**上下文恢复处理**：对话恢复后（上下文压缩、中断后继续），主 Agent 第一条操作必须是：
1. 重新加载 `design2code` skill 规范
2. 读取 `artifact/story-plan.md`，核对 `### 当前阶段检查表` 与 `### 下一操作`
3. 从最近未完成步骤继续，**不得**凭记忆惯性跳过流程步骤（尤其 Coder/Reviewer Agent spawn 和 PR 创建前的用户询问）

执行每一步后，同步更新检查表状态（待办 → 完成）与 `### 下一操作` 字段。

### 2.1 更新 Roadmap 中的当前 Story 状态

在 Roadmap 中更新当前 Story 及其状态。将当前 Story 的阶段检查表所有步骤重置为 待办，并设置 `### 下一操作` 为 `2.2 git rebase + 建分支`。

### 2.2 Git 同步与建分支

```bash
# 检测默认分支名
DEFAULT_BRANCH=$(git remote show upstream 2>/dev/null | grep 'HEAD branch' | awk '{print $NF}')
# 若无法检测，默认使用 master
DEFAULT_BRANCH=${DEFAULT_BRANCH:-master}

# 同步上游
git fetch upstream
git checkout $DEFAULT_BRANCH
git rebase upstream/$DEFAULT_BRANCH

# 建特性分支（命名：feature/S<N>-<kebab-case-story-name>）
git checkout -b feature/S1-pod-status-sync
```

若遇到 remote 缺失、fetch 失败、rebase 有冲突等问题，**停止并向用户报告**，不继续编码。

更新 Roadmap：将检查表 `2.2 git rebase + 建分支` 标记为 完成，设置 `### 下一操作` 为 `2.3-A spawn Coder Agent`。

更新 Roadmap，在 Story 总览表格中记录分支名。

### 2.3 编码 + 评审双 Agent 循环

**无法 spawn 子 Agent 时**：若运行环境没有 `Agent` 工具、子 Agent 未配置或 spawn 失败，**不得跳过 Coder/Reviewer 职责**——由**主 Agent**在同一对话中**切换身份**串行完成，按下面的 agent prompt 扮演。

最大轮次：**3 轮**。终止条件：Reviewer 无重大问题 或 用户否决评审意见 或 达到上限。

#### 每轮步骤

**步骤 A：spawn Coder Agent（独立子上下文）**

使用 `Agent` 工具启动独立 Coder 子上下文，并将上文「Coder 声明」与以下任务输入一并传入：

```
你是一个编码专家，负责在 openFuyao 项目中实现 Story 所需的代码变更。

任务背景：

## 验收标准
<acceptance_criteria_list>

## 开发与验证操作清单
<operation_checklist>

## story-plan 特别注意
<verbatim_特别注意_正文 或 "无">

## 上一轮评审意见（如有）
<reviewer_feedback_from_story_plan_md 或 "无">

## 额外指导（如有）
<user_manual_guidance 或 "无">

若 `story-plan 特别注意` 中有实质约定，与本声明任务要求冲突时，以该节为准。

任务要求：
1. 分析需要修改/创建哪些文件，在实现前先说明文件列表和关键接口
2. 按操作清单逐步实现必要变更，写入磁盘
3. 同轮补充或更新单元测试；若 Story 不适用单元测试，必须说明原因
4. 单元测试优先覆盖验收标准、边界条件和错误路径
5. 自验证：确认变更可编译/解释通过，无明显语法错误；能运行相关单元测试时必须执行并记录结果
6. 完成后输出：变更文件列表、关键决策说明、单元测试覆盖情况、已执行的验证、未解决的疑点（如有）
```

等待 Coder Agent 完成，读取其输出摘要，更新 Roadmap 中的 Story 状态与执行日志。

更新 Roadmap：将检查表 `2.3-A spawn Coder Agent` 标记为 完成，设置 `### 下一操作` 为 `2.3-B spawn Reviewer Agent`。

**步骤 B：spawn Reviewer Agent（独立子上下文）**

使用 `Agent` 工具启动独立 Reviewer 子上下文，并将上文「Reviewer 声明」与以下评审输入一并传入。先运行 `git diff --name-only` 获取变更文件列表：

```
你是 design2code 评审 Agent。你的职责是根据调用方提供的 Story 与变更上下文，加载并遵循 `openfuyao-powers:code-reviewer`，生成规范代码评审报告。

任务背景：

## 变更文件
<git_diff_name_only_output>

## story-plan 特别注意
<verbatim_特别注意_正文 或 "无">

## Story 验收标准
<acceptance_criteria_list>

## 已执行的验证信息
<coder_validation_summary 或 "未提供">

若 `story-plan 特别注意` 中有实质约定，与本声明要求冲突时，以该节为准。

工作方式：
1. 加载 `openfuyao-powers:code-reviewer` skill
2. 自行运行 `git diff` 获取完整变更，必要时用 Read 查看关键文件全文
3. 仅以本次 Story 变更、验收标准和验证信息为主要审阅边界
4. 必须检查是否补充或更新了必要单元测试；全量单元测试覆盖率要求达到 50%
5. 可以查看未改动文件来理解接口契约、调用方式和项目惯例，但不要把历史遗留问题作为本次变更的问题提出，除非本次改动触发、放大或依赖了该问题
6. 不修改代码、不提交 commit
7. 如果上下文不足，按 `code-reviewer` skill 的要求在报告中列出开放问题，不要臆测 Story 目标

输出：不用按照 `code-reviewer` skill 要求的 Markdown 评审报告，使用如下简化模板：

### 重大问题（必须修改）
1. <问题描述> — <文件:行号> — <修改建议>

### 建议改进（可选）
1. <建议> — <理由>

### 认可点
- <做得好的地方>

### 总体评价
<一句话总结，明确说明是否有重大问题>
```

等待 Reviewer Agent 完成，将评审报告写入 Roadmap 中的 Story 状态与执行日志。

更新 Roadmap：将检查表 `2.3-B spawn Reviewer Agent` 标记为 完成，设置 `### 下一操作` 为 `2.3-C 展示评审，等待用户决策`。

**步骤 C：展示评审报告，等待用户决策**

**停止当前循环**，向用户展示完整评审报告，提供三个选项，根据用户选择继续流程，并将用户决策记录到 Roadmap：

```
本轮评审完成（第 N/3 轮）。

[评审报告内容]

请选择：
1. 接受当前代码，进入提交阶段
2. 继续修改（将进入第 N+1 轮，Coder 收到上述评审意见）
3. 手动指导（输入额外指令，将附加到下一轮 Coder 提示）
```

- 选 **1**：退出编码循环，更新 Roadmap 检查表 `2.3-C` 为 完成，设置 `### 下一操作` 为 `2.4 git commit`
- 选 **2**：进入下一轮（更新 Roadmap，重复步骤 A），重置检查表 `2.3-A`、`2.3-B`、`2.3-C` 为 待办，设置 `### 下一操作` 为 `2.3-A spawn Coder Agent`
- 选 **3**：用户输入指令文字，存入 Roadmap，进入下一轮；检查表更新同选项 2

**达到上限（3 轮）**：直接进入提交阶段，不再询问是否继续编码修改。

#### Agent 间通信

- Roadmap 文件是 Coder/Reviewer 子上下文之间**唯一的信息传递媒介**
- Coder 从此文件读取上一轮评审意见，注入 Coder prompt，并写入Coder 编码摘要与验收情况
- Reviewer 将当前轮评审报告写入此文件

### 2.4 提交 Commit

只 commit 本轮 Story 交付涉及的代码、测试、资源文件、Readme 文档等，不要添加需求拆解、方案设计、开发计划等开发中间态产物。

**Commit 消息**：**禁止**在提交说明中出现 `Co-authored-by:`（大小写不敏感）及任何等价的共同作者尾栏；不要使用会追加该尾栏的 `git commit` 参数、prepare-commit-msg 钩子注入或模板。若环境自动带入，须在提交前删除后再完成 commit。

```bash
# 提交所有变更
git add .
git commit -m "feat: [S<N>] <story-title>

- 实现 <关键功能摘要>
- 补充单元测试与验证
- 相关 SR: <sr_refs>
- 相关 AR: <ar_refs>"

# 推送到 origin
git push origin feature/S<N>-<kebab-story-name>
```

若遇到 commit 、push 失败等问题，**停止并向用户报告**，不继续执行命令。

更新 Roadmap：将检查表 `2.4 git commit` 标记为 完成。

### 2.5 创建 PR

**先询问用户是否需要推送 PR**。若用户需要，则进入下面的 PR 创建流程，否则跳过 2.5 与 2.6。

更新 Roadmap：将检查表 `2.5 询问用户是否创建 PR` 标记为 完成。若用户选择创建 PR，设置 `### 下一操作` 为 `2.6 等待 PR 合入`；否则当前 Story 流程结束。

使用 `Skill` 工具调用 **`gitcode-pr-creator`**（分支统计、MCP 调用、squash、模板编写等通用逻辑由该 skill 执行）。本阶段只组装 Story 场景的个性化字段：

| 字段 | 取值 |
|------|------|
| `title` | `[S<N>] <story-title>` |
| `head` | `feature/S<N>-<kebab-story-name>` |
| `base` | `<DEFAULT_BRANCH>`（即 2.4 检测到的默认分支） |
| `body` | 按下方模板填写 |

PR 创建成功后，在 Story 总览表格中更新当前 Story 的 PR 链接与状态

### 2.6 确认 PR 合入

若在 2.5 中为用户创建了 PR，则需要打印如下输出，并等待接受用户回复 PR 已合入。

```
Story S<N> PR 已创建：<pr_url>

请审查并合入。合入后请回复"已合入"以继续下一个 Story。
```

用户确认后：
1. 使用 `mcp__gitcode-mcp__gitcode_get_pull_request` 验证 PR 状态确为已合入（merged），验证通过后继续。
2. 更新 Roadmap，在 Story 总览表格中更新该 Story 及 PR 状态
3. 将检查表 `2.6 等待 PR 合入` 标记为 完成
4. 继续下一个 Story（回到 2.1）

---

## 阶段 3：完成总结

所有 Story 完成后，根据 Roadmap 中的 Story 信息与执行日志输出：

```markdown
## design2code 完成总结

**方案设计文档**：<路径>
**完成时间**：<timestamp>

| Story | 名称 | PR | 合入时间 |
|-------|------|----|---------|
| S1 | <名称> | <pr_url> | <time> |
| S2 | <名称> | <pr_url> | <time> |

**关键变更摘要**：
- <每个 Story 的一句话说明>
```

---

## 错误处理

| 场景 | 处理方式 |
|------|---------|
| 解析文档失败（找不到 Story 块） | 向用户报告解析结果，要求确认文档路径或格式 |
| git rebase 有冲突 | 停止，报告冲突文件，等待用户手动解决后确认继续 |
| Coder Agent 执行失败 | 记录错误到 Roadmap，询问用户：重试/跳过/中止 |
| Reviewer Agent 执行失败 | 视为本轮无评审意见，询问用户是否继续下一轮或接受当前代码 |
| PR 创建失败 | 保留代码变更和分支，提示用户手动创建 PR，用户确认 PR 号后继续 |
| PR 合入验证失败（MCP 返回未合入） | 提示用户 PR 状态不符，等待用户再次确认 |

---

## 质量门禁

- [ ] `artifact/story-plan.md` 已创建，所有 Story 均有记录
- [ ] 每个 Story 至少经过 1 轮 Reviewer 评审
- [ ] 每个 Story 已补充/更新必要单元测试，或已记录不适用原因
- [ ] 每个 Story 均有对应 PR 且已合入
- [ ] 所有 Story 状态均为 `completed`
