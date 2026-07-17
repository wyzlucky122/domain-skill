---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainKnowledge
metadata:
  id: KNOWLEDGE-DEPLOY-004
  title: v25.09 历史产品范围与能力边界
  status: draft
scope:
  lifecycle: [artifact-preparation, addon-install, operations]
  components: [npu-operator, installer-website, image-registry]
provenance:
  sources:
    - path: knowledge-development/raw-sources/incident-reports/网上问题.csv
      rows: [60, 61, 77]
---

# KNOWLEDGE-DEPLOY-004：v25.09 历史产品范围与能力边界

v25.09 事故记录中曾明确以下能力不在当时规格范围：

- npu-operator 卸载时一并卸载驱动。
- 自动识别 NPU 卡型并提供完整离线驱动安装包。
- 通过前端自定义远程非公共镜像仓接入配置。

这些是历史范围，不能用于判断当前版本是否仍不支持。需求分析、方案设计或问题定位时必须重新核对当前版本规格，不得把历史“不支持”当作永久产品事实。

