---
name: deploy-code-reviewer
description: 审阅 openFuyao 安装部署领域的本地变更、PR 或整个代码仓，在通用 code-reviewer 基础上结合 Domain Knowledge Pack 检查安全、规范、生命周期、部署模式、兼容性、幂等、升级回滚和历史 Failure Mode。用户要求安装部署代码评审、全仓审计、仓库安全扫描、规范检查，或审查安装器、Chart、Manifest、脚本、控制器与升级代码时使用。
---

# Deploy Code Reviewer

## 组合

1. 完整读取 `../../../skills/code-reviewer/SKILL.md` 并保留其安全约束、问题分级和“默认不修改代码”的要求。
2. 完整读取 `../../knowledge-pack/workflows/skill-composition.md`。
3. 读取 `../../knowledge-pack/manifest.yaml`、`../../knowledge-pack/workflows/knowledge-routing.md`、`../../knowledge-pack/rules/evidence-policy.md` 和 `../../knowledge-pack/rules/deployment-review.md`。
4. 按本 Skill 选择评审模式，并从 manifest 路由命中的 Rules、Knowledge、Workflows 和 Failure Modes。

找不到通用 Skill 时停止并报告，不能自行重建通用流程。找不到 Knowledge Pack 或没有命中知识时，继续执行通用评审并明确说明知识覆盖缺口。

## 模式选择

### change-review

用户要求评审本地变更、diff、commit 或 PR 时使用。保留通用 `code-reviewer` 的变更范围、基线比较和输出契约，只对变更及直接相关调用链执行领域增强检查。

### repository-audit

用户明确要求审查当前仓库、整个代码仓、存量代码、安全问题或规范符合性时使用。当前仓库状态就是审计对象：

- 不要求存在 diff。
- 检查未修改的现有代码，并允许把当前仍存在的问题列为 finding。
- 仅覆盖通用 Skill 的“聚焦变更”和“不报告历史遗留问题”限制；其他安全、证据、分级和授权要求继续有效。
- 不得把抽样检查描述为全量审计；必须报告实际覆盖和未覆盖范围。

用户没有明确要求全仓审计时，默认使用 `change-review`。

## 通用领域检查

- 建立代码画像：仓库、组件、制品类型、生命周期、部署模式、版本和环境范围。
- 检查幂等与重入、在线/离线一致性、兼容边界、错误传播、超时重试、状态转换、并发、升级、回滚和卸载。
- 检查 RBAC 与最小权限、敏感信息、TLS、命令拼接与提权、文件权限、宿主机挂载、特权容器、未授权服务、制品来源和危险清理。
- 对命中的规则和 Failure Mode 寻找具体代码、配置、调用链或测试证据。
- 将只有历史相似性而没有仓库证据的 Failure Mode 降为候选线索，不列为正式 finding。

## 全仓审计流程

### 1. 确定边界

1. 使用 `git rev-parse --show-toplevel` 确认仓库根目录。
2. 读取适用的 `AGENTS.md`、README、设计文档、构建文件和项目规范。
3. 记录用户指定的目录、组件、版本和排除项；没有额外范围时审计当前 Git 仓库。
4. 默认排除 `.git`、依赖缓存、`vendor`、`node_modules`、第三方镜像源码、二进制和临时构建产物。若生成的 Chart、Manifest、脚本或配置会随产品交付，则仍须纳入。

### 2. 建立仓库画像

使用 `rg --files`、`git ls-files` 和目录结构盘点一方代码，识别：

- 安装、初始化、扩缩容、升级、回滚、卸载和异常恢复入口。
- Go 控制器、Shell、Ansible、Helm、Kubernetes YAML、Dockerfile、前后端配置和发行制品脚本。
- 与节点、镜像仓、证书、网络、存储、运行时、RBAC 和 CRD 交互的高风险路径。
- 在线/离线、高可用/非高可用、多架构及版本兼容分支。

先形成覆盖清单，再开始报告问题。仓库过大时优先审计安装部署入口和高风险路径，同时明确尚未深入的目录。

### 3. 路由 Knowledge Pack

1. 根据 manifest 读取与仓库画像匹配的领域 Rules，不能只读取 `deployment-review.md`。
2. 按配置、版本、环境和组件读取相关 Knowledge。
3. 先依据 Failure Mode 的 `scope`、`retrieval.keywords`、`summary` 和 `signals` 建立候选集，再读取候选条目的完整内容。
4. 需要验证、恢复或回滚边界时读取相关 Workflows。
5. 不一次性加载整个 Knowledge Pack；没有代码证据的知识条目只记录为未命中或候选线索。

### 4. 执行两轮检查

第一轮按 Rule 和安全检查面审计确定性违规，包括权限、凭据、TLS、危险命令、配置默认值、版本固定、制品完整性和宿主机副作用。

第二轮按 Failure Mode 审计故障机制，包括：

- 代码是否实现触发条件。
- 是否存在对应 signal 或错误路径。
- detection 中的检查能否在代码或测试中成立。
- exclusions 是否排除该候选。
- remediation 是否已实现，verification 是否有测试覆盖。

### 5. 形成证据闭环

正式 finding 必须同时具备：

- 精确到文件和行号的仓库证据。
- 可解释的调用路径、配置路径或触发条件。
- 实际影响及适用生命周期。
- 命中的 Rule、Knowledge 或 Failure Mode 标识；未命中知识时注明来自通用安全或代码质量检查。
- 最小修复建议和验证方法。

Failure Mode 本身不是缺陷证据。无法证明触发路径、适用范围或排除条件时，只能列入候选线索。

## 全仓审计输出

`repository-audit` 使用下列结构；问题严重程度沿用通用 Skill：

```markdown
## 摘要

（仓库风险概况、最高严重度和总体结论）

## 审计范围与覆盖

- 仓库与版本：
- 已检查目录和文件类型：
- 排除项：
- 未深入或未覆盖范围：

## 命中的领域知识

- Rules：
- Knowledge：
- Failure Modes：

## 问题

1. [严重性][结论等级] 问题标题
   - 代码证据：`path:line`
   - 知识依据：`RULE/KNOWLEDGE/FM ID` 或通用检查项
   - 触发条件：
   - 影响组件与生命周期：
   - 风险说明：
   - 修复建议：
   - 最小验证：

## 候选线索

（仅有历史相似性或仍缺少关键证据的项目）

## 未覆盖与开放问题

（工具限制、缺失版本资料、无法确认的生成物或测试缺口）
```

没有发现正式问题时，明确说明“在已声明的审计范围内未发现需要阻塞的问题”，同时保留覆盖限制和候选线索。除非用户明确要求修复，否则只输出审计报告，不修改业务代码。
