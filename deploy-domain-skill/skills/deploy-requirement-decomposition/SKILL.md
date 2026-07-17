---
name: deploy-requirement-decomposition
description: 将 openFuyao 安装部署原始需求拆解为 IR、SR、AR 基线，在通用 requirement-decomposition 基础上识别生命周期、部署模式、环境兼容、制品、可恢复性、升级回滚和可观测性约束。用户要求分析安装、集群部署、扩缩容或升级需求时使用。
---

# Deploy Requirement Decomposition

1. 完整读取 `../../../skills/requirement-decomposition/SKILL.md` 并保持其 IR→SR→AR 追踪与基线输出规则。
2. 读取 `../../knowledge-pack/workflows/skill-composition.md`、`../../knowledge-pack/knowledge/domain-model.md` 和 `../../knowledge-pack/rules/test-coverage.md`。
3. 按范围读取 Failure Modes，用于发现遗漏场景和非功能需求候选。

## 领域扩展

- 建立角色、生命周期、部署模式、环境、版本、制品及组件边界。
- 将主流程、异常恢复、幂等、在线离线、兼容、升级回滚和诊断能力拆成可追踪需求。
- 区分用户需求、来源事实和分析推导，不能用历史故障替代需求来源。
- AR 必须可验证，包含前置状态、触发、期望状态和可观察证据。
- 暴露未决的支持矩阵、性能指标或回滚能力，不自行编造约束值。

