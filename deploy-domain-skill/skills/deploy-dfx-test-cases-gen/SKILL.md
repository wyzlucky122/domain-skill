---
name: deploy-dfx-test-cases-gen
description: 为 openFuyao 安装部署能力生成 DFX 非功能测试用例，在通用 dfx-test-cases-gen 基础上补充可靠性、可恢复性、性能、安全、兼容性、可诊断性及在线离线部署约束。用户要求生成安装部署 DFX、DFT、DFD、DFS、DFR 或 DFP 测试用例时使用。
---

# Deploy DFX Test Cases Generator

1. 完整读取 `../../../skills/dfx-test-cases-gen/SKILL.md` 并保持其 CSV 契约和质量要求。
2. 读取 `../../knowledge-pack/workflows/skill-composition.md`、`../../knowledge-pack/workflows/knowledge-routing.md`、`../../knowledge-pack/rules/test-coverage.md` 和 `../../knowledge-pack/knowledge/domain-model.md`。
3. 按范围检索 Failure Modes，用其触发、检测和验证信息补充高价值场景。

## 领域扩展

- 建立环境、生命周期、部署模式、规模和版本的测试因子。
- 覆盖超时、重试、中断恢复、幂等、资源压力、安全边界、诊断信息、升级和回滚。
- 将在线/离线、架构和操作系统作为适用性因子，不默认做无效全组合。
- 每条用例明确注入点、可观察证据、恢复目标和清理条件。
- 标记资料未定义的指标，不自行编造性能阈值或兼容矩阵。

