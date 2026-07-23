---
name: deploy-code-reviewer
description: 审阅 openFuyao 安装部署领域的本地变更或 PR 变更，在通用 code-reviewer 基础上结合 Domain Knowledge Pack 检查安全、规范、生命周期、部署模式、兼容性、幂等、升级回滚和历史 Failure Mode。用户要求评审安装器、Chart、Manifest、脚本、控制器、配置或升级代码的变更时使用；整个代码仓或存量代码审计应使用 repo-inspector 的领域扩展。
---

# Deploy Code Reviewer

## 组合

1. 完整读取 `../../../skills/code-reviewer/SKILL.md`。
2. 保留通用 Skill 的变更范围、Git 基线、项目规范、问题分级、证据要求、输出格式和“默认不修改代码”约束。
3. 完整读取 `../../knowledge-pack/workflows/skill-composition.md`。
4. 读取 `../../knowledge-pack/manifest.yaml`、`../../knowledge-pack/workflows/knowledge-routing.md`、`../../knowledge-pack/rules/evidence-policy.md` 和 `../../knowledge-pack/rules/deployment-review.md`。
5. 根据本次变更按需加载命中的 Rules、Knowledge、Workflows、Failure Modes 和 References。

找不到通用 Skill 时停止并报告，不能自行重建通用流程。找不到 Knowledge Pack 或没有命中知识时，继续执行通用评审并明确说明知识覆盖缺口。

## 领域增强

1. 从 diff、PR 描述和直接相关调用链识别组件、制品类型、生命周期、部署模式、版本和环境范围。
2. 使用命中的 Rules 检查幂等与重入、在线/离线一致性、兼容边界、错误传播、超时重试、状态转换、并发、升级、回滚和卸载。
3. 检查 RBAC 与最小权限、敏感信息、TLS、命令拼接与提权、文件权限、宿主机挂载、特权容器、未授权服务、制品来源和危险清理。
4. 依据 Failure Mode 的 `scope`、`retrieval.keywords`、`summary` 和 `signals` 建立候选集，只读取与变更及直接相关调用链匹配的条目。
5. 需要确认恢复、回滚或验证边界时读取相关 Workflows。
6. 变更涉及 API 路径、CR Kind/字段、配置键、命令参数、安装或升级顺序、支持范围和版本限制时，在 `../../knowledge-pack/references/docs-index.yaml` 中搜索命中条目，再按 `path` 读取原始文档。
7. 不一次性加载整个 Knowledge Pack 或全部原始文档。

## 结论约束

- Failure Mode 和原始文档是候选依据，不是代码缺陷的独立证据。
- 正式问题必须定位到本次变更或由本次变更触发、放大、依赖的直接相关代码，并说明触发路径和实际影响。
- 文档与代码不一致时先核对 `versionScope`、目标版本、实现和测试；无法判断时报告为契约冲突或开放问题。
- 只有历史相似性或关键词命中而缺少代码证据时，只列为候选线索，不得输出为已确认问题。
- 在通用 `code-reviewer` 输出格式内补充命中的 Rule、Knowledge、Failure Mode 或 Reference，以及影响的生命周期、部署模式和最小验证方法。
- 没有命中领域知识时，仍完成通用评审并明确说明领域知识覆盖缺口。
