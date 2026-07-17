---
name: deploy-feature-level-test-cases-gen
description: 为 openFuyao 安装部署特性生成 FIT 特性级集成测试用例，在通用 feature-level-test-cases-gen 基础上覆盖生命周期状态、部署模式、环境组合、异常恢复、升级回滚及历史 Failure Mode。用户要求生成安装、部署、扩缩容或升级特性的 FIT 用例时使用。
---

# Deploy Feature-level Test Cases Generator

1. 完整读取 `../../../skills/feature-level-test-cases-gen/SKILL.md` 并保持其 CSV、正交设计和去重规则。
2. 读取 `../../knowledge-pack/workflows/skill-composition.md`、`../../knowledge-pack/workflows/knowledge-routing.md`、`../../knowledge-pack/rules/test-coverage.md` 和 `../../knowledge-pack/knowledge/domain-model.md`。
3. 检索适用 Failure Modes，只将可复现的触发条件转化为用例。

## 领域扩展

- 先拆生命周期状态转换，再组合部署模式、环境、版本和异常因子。
- 覆盖主路径、输入校验、任务中断、重复执行、失败恢复及适用的升级回滚。
- 预期结果必须能从状态、日志、事件、资源或业务可用性观察。
- 对不支持或未定义的组合标明依据，不擅自扩展产品支持范围。
- 记录 Failure Mode 与用例的对应关系，避免机械改写故障标题。

