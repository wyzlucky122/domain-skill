---
name: deploy-gitcode-pr-manager
description: 创建、同步和维护 openFuyao 安装部署领域 GitCode Pull Request，在通用 gitcode-pr-manager 基础上持续维护生命周期影响、部署模式、兼容性、升级回滚风险和验证状态。用户要求维护安装部署 PR 或追加提交后同步 PR 描述时使用。
---

# Deploy GitCode PR Manager

1. 完整读取 `../../../skills/gitcode-pr-manager/SKILL.md` 并保留其 PR 创建、查找、同步和外部写入规则。
2. 读取 `../../knowledge-pack/workflows/skill-composition.md`、`../../knowledge-pack/rules/evidence-policy.md` 和 `../../knowledge-pack/templates/domain-finding.md`。
3. 根据每次新增变更重新路由领域规则与 Failure Modes。

## 领域扩展

- 重新计算组件、生命周期、部署模式、版本和制品影响，不只追加提交列表。
- 同步验证状态，明确已验证、未验证或不适用的部署组合。
- 新提交改变兼容、升级或回滚结论时更新风险和 reviewer 提示。
- Failure Mode 关联必须来自当前变更证据。
- 继续执行通用 Skill 的用户确认和远端写入门禁。

