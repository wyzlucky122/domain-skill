---
name: deploy-test-cases-reviewer
description: 评审 openFuyao 安装部署领域的 CSV 或 Markdown 测试用例，在通用 test-cases-reviewer 基础上检查生命周期、部署模式、环境兼容、异常恢复、升级回滚、可观察证据和 Failure Mode 覆盖。用户要求评审安装部署 FIT、DFX 或功能测试用例时使用。
---

# Deploy Test Cases Reviewer

1. 完整读取 `../../../skills/test-cases-reviewer/SKILL.md` 并保持其逐用例通过/失败结论与整改建议格式。
2. 读取 `../../knowledge-pack/workflows/skill-composition.md`、`../../knowledge-pack/rules/test-coverage.md` 和 `../../knowledge-pack/rules/evidence-policy.md`。
3. 按用例范围检索 Failure Modes，检查高风险触发与验证闭环。

## 领域扩展

- 建立需求到生命周期、部署模式、环境、版本和异常因子的覆盖矩阵。
- 检查前置条件可搭建、步骤可执行、结果可从状态/日志/事件/资源观察。
- 检查中断、重试、幂等、网络/存储/制品异常及适用的升级回滚。
- 不因未覆盖每条 Failure Mode 就机械判失败，只评估范围相关风险。
- 对缺少支持矩阵或需求依据的用例标记信息缺口。

