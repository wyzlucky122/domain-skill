---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainKnowledge
metadata:
  id: KNOWLEDGE-DEPLOY-003
  title: NUMA distance 开关的历史行为说明
  status: draft
scope:
  lifecycle: [addon-install, operations]
  components: [numa-affinity, volcano]
provenance:
  sources:
    - path: knowledge-development/raw-sources/incident-reports/网上问题.csv
      rows: [56, 63]
---

# KNOWLEDGE-DEPLOY-003：NUMA distance 开关的历史行为说明

历史记录表明，关闭 NUMA distance 不等于强制调度到远距离 NUMA；曾有测试用例把这一行为描述错误。功能未生效也可能源于用户没有设置对应拓扑策略。

使用这项知识时应分别核对：

- 是否配置拓扑策略。
- 开关实际改变的调度偏好或约束。
- Volcano 和 NUMA 组件版本。
- 测试用例预期是否符合产品规格。

本条目只说明历史语义争议，当前准确行为仍需以目标版本设计和测试为准。

