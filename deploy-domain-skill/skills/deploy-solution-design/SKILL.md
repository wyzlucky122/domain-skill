---
name: deploy-solution-design
description: 为 openFuyao 安装部署需求生成方案设计和 4+1 架构视图，在通用 solution-design 基础上补充生命周期状态机、部署模式、环境制品、组件依赖、幂等恢复、兼容性及升级回滚设计。用户要求设计安装、集群部署、扩缩容或升级方案时使用。
---

# Deploy Solution Design

1. 完整读取 `../../../skills/solution-design/SKILL.md`，严格保留其备选方案、正交决策点和等待用户拍板要求。
2. 读取 `../../knowledge-pack/workflows/skill-composition.md`、`../../knowledge-pack/knowledge/domain-model.md`、`../../knowledge-pack/rules/deployment-review.md` 和 `../../knowledge-pack/rules/evidence-policy.md`。
3. 按设计范围读取有来源的组件、兼容、工作流知识与 Failure Modes。

## 领域扩展

- 备选方案分别评估在线/离线、环境适配、制品、状态持久化、失败恢复、升级和回滚。
- 4+1 视图表达外部边界、组件职责、运行状态、部署拓扑及源码组织。
- 状态机给出入口、目标、中间、失败、重试和终止状态及其不变量。
- Failure Mode 只作为设计风险和验证输入；未验证知识不得写成架构事实。
- 用户决策后的成稿只写定案设计，并给出可追踪验证策略。

