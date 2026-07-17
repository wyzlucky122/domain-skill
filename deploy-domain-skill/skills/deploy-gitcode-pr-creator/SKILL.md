---
name: deploy-gitcode-pr-creator
description: 为 openFuyao 安装部署仓库创建 GitCode Pull Request，在通用 gitcode-pr-creator 基础上补充受影响生命周期、部署模式、兼容范围、升级回滚、领域风险和验证证据。用户要求提交安装部署代码、Chart、Manifest、脚本或文档 PR 时使用。
---

# Deploy GitCode PR Creator

1. 完整读取 `../../../skills/gitcode-pr-creator/SKILL.md`，遵守其分支、提交、推送、模板和创建授权要求。
2. 读取 `../../knowledge-pack/workflows/skill-composition.md`、`../../knowledge-pack/rules/evidence-policy.md` 和 `../../knowledge-pack/templates/domain-finding.md`。
3. 按变更范围读取相关领域规则和 Failure Modes。

## 领域扩展

- PR 摘要标明组件、生命周期、部署模式、版本和制品类型。
- 风险部分说明兼容性、在线/离线、幂等、升级和回滚影响。
- 测试部分列出实际命令、环境与结果，区分已验证和建议验证。
- 若关联 Failure Mode，说明触发条件如何被消除及如何防回归。
- 不改变通用 Skill 的用户确认点和外部写入约束。

