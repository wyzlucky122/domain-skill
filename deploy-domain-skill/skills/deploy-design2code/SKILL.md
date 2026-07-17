---
name: deploy-design2code
description: 将已定案的 openFuyao 安装部署方案按 Story 实现为代码，在通用 design2code 基础上增加安装生命周期、部署模式、兼容性、制品、升级回滚和领域验证要求。用户要求落地安装部署领域设计、按 Story 编码或交付相关 PR 时使用。
---

# Deploy Design2Code

1. 完整读取 `../../../skills/design2code/SKILL.md`，保留其 Story、协作评审、人工确认、提交和 PR 门禁。
2. 读取 `../../knowledge-pack/workflows/skill-composition.md`、`../../knowledge-pack/workflows/knowledge-routing.md`、`../../knowledge-pack/rules/deployment-review.md` 和 `../../knowledge-pack/knowledge/domain-model.md`。
3. 按 Story 检索适用 Failure Modes，读取其检测、修复和验证信息。

## 领域扩展

- 在 Roadmap 中为每个 Story 记录组件、生命周期、部署模式、兼容范围及升级回滚影响。
- 编码前确认状态迁移、失败恢复、幂等、制品和配置兼容；缺少设计决策时沿用通用流程暂停确认。
- 把领域规则转换为实现约束和验收项，不把 Failure Mode 直接当作需求。
- 验证主路径、异常恢复，以及适用的离线、升级、回滚或多架构场景。
- Reviewer 独立核验现场证据，不能仅确认 Coder 声称已遵循知识包。

