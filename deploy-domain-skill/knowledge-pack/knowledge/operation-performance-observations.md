---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainKnowledge
metadata:
  id: KNOWLEDGE-DEPLOY-006
  title: bke init、reset 与失败重试的历史性能观察
  status: draft
scope:
  lifecycle: [bootstrap, uninstall, scale-out]
  components: [bkeadm, cluster-api-provider-bke]
provenance:
  sources:
    - path: knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv
      rows: [11]
    - path: knowledge-development/raw-sources/incident-reports/网上问题.csv
      rows: [23]
---

# KNOWLEDGE-DEPLOY-006：bke init、reset 与失败重试的历史性能观察

历史记录曾指出：

- bke init 和 bke reset 执行时间偏长，但不直接影响部署正确性。
- 扩容失败固定尝试多次会显著增加用户等待时间。

这些记录属于性能与体验观察，不足以单独定义故障模式。方案和代码评审时应明确各阶段超时、重试次数、快速失败条件和可观察进度；具体阈值必须来自目标版本规格或测量，不能从历史记录直接推断。

