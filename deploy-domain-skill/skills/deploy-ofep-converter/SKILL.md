---
name: deploy-ofep-converter
description: 将 openFuyao 安装部署技术方案转换为标准 oFEP，在通用 ofep-converter 基础上补充部署生命周期、环境与制品、组件边界、在线离线模式、兼容性、升级回滚及可运维性视图。用户要求转换安装、集群部署或升级方案为 oFEP 时使用。
---

# Deploy oFEP Converter

1. 完整读取 `../../../skills/ofep-converter/SKILL.md` 并保持其模板结构和 4+1 视图合规要求。
2. 读取 `../../knowledge-pack/workflows/skill-composition.md`、`../../knowledge-pack/knowledge/domain-model.md` 和 `../../knowledge-pack/rules/evidence-policy.md`。
3. 按方案范围读取有来源的组件、流程、兼容性知识和 Failure Modes。

## 领域扩展

- 上下文视图标出用户、安装器、集群、制品源及外部基础设施边界。
- 运行和部署视图表达关键状态、依赖顺序、失败恢复、在线/离线差异及升级回滚。
- 将 Failure Mode 转化为风险、约束或验证场景，不能写成无来源的事实。
- 对缺失的兼容、回滚或环境支持范围标为待决项。
- 成稿只反映已定案方案，并保留通用 Skill 的格式检查。

