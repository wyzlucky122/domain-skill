---
name: deploy-gitcode-issue-creator
description: 为 openFuyao 安装部署领域在 GitCode 创建缺陷或需求 Issue，在通用 gitcode-issue-creator 基础上补齐生命周期、部署模式、环境版本、组件边界、证据和验证信息。用户要求提交安装、部署、升级、回滚或安装器相关问题单时使用。
---

# Deploy GitCode Issue Creator

1. 完整读取 `../../../skills/gitcode-issue-creator/SKILL.md` 并遵守其目标仓库、模板和外部写入约束。
2. 读取 `../../knowledge-pack/workflows/skill-composition.md`、`../../knowledge-pack/workflows/knowledge-routing.md`、`../../knowledge-pack/rules/evidence-policy.md` 和 `../../knowledge-pack/templates/domain-finding.md`。
3. 缺陷按范围检索 Failure Modes；需求只将其作为风险与验收参考。

## 领域扩展

- 补充发生阶段、部署模式、版本、操作系统/架构、网络/存储和关键配置。
- 区分原始症状、证据、候选根因和已确认根因。
- 写明复现步骤、预期与实际、影响范围、临时规避和验证方法。
- 未经验证的 Failure Mode 只作为调查线索。
- 创建 Issue 前继续执行通用 Skill 的用户确认和仓库校验。

