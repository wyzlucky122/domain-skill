---
name: deploy-gitcode-pr-review
description: 评审 openFuyao 安装部署领域 GitCode Pull Request，在通用 gitcode-pr-review 基础上增加安装生命周期、部署模式、兼容性、幂等、制品完整性、升级回滚和 Failure Mode 证据检查。用户要求审阅安装部署 PR 或发表领域评审意见时使用。
---

# Deploy GitCode PR Review

1. 完整读取 `../../../skills/gitcode-pr-review/SKILL.md`，保留其元数据获取、基线对比、评论发布和 checklist 契约。
2. 读取 `../../knowledge-pack/workflows/skill-composition.md`、`../../knowledge-pack/rules/evidence-policy.md` 和 `../../knowledge-pack/rules/deployment-review.md`。
3. 按 diff 范围检索 Failure Modes，并验证适用条件和排除条件。

## 领域扩展

- 建立 PR 的组件、生命周期、部署模式、版本和制品影响矩阵。
- 检查状态迁移、失败恢复、幂等、在线离线、兼容、升级及回滚风险。
- 每个领域问题引用 diff、配置或测试证据；历史相似问题不等于当前缺陷。
- checklist 补充受影响部署组合与实际验证状态。
- 发布评论前继续遵循通用 Skill 的授权要求。

