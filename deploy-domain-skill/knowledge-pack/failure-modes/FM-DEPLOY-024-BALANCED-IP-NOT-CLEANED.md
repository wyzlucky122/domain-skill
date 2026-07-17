---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-024-BALANCED-IP-NOT-CLEANED"
  title: "集群删除未清理 balanced IP 导致 VIP 无法复用"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "functional"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "uninstall"
    - "workload-cluster-install"
  components:
    - "keepalived"
    - "balanced-ip"
  versions:
    - "rc.2"
summary: "集群删除时没有从 keepalived master 网卡清理 balanced IP，导致该 VIP 后续无法被新集群重复使用。"
symptoms:
  -
    statement: "balanced IP 无法重复使用"
    evidenceRefs:
      - "source-31"
signals:
  - type: "config"
    value: "集群删除后 keepalived master 网卡仍保留历史 balanced IP"
detection:
  steps:
    - action: "删除集群前后记录 VIP、keepalived 角色和各节点网卡地址，并检查新集群申请同一 VIP 的结果。"
      expected: "故障成立时旧集群资源已删除但 VIP 仍绑定在原网卡，导致复用冲突。"
      evidence: "网卡地址、keepalived 状态和集群删除事件"
remediation:
  fixes:
    - "在集群删除流程中按资源归属清理 keepalived master 网卡上的 balanced IP。"
  riskNotes:
    - "删除 VIP 前必须确认其归属和当前流量，防止移除仍在服务的生产地址。"
verification:
  steps:
    - action: "删除测试集群后用新集群重新申请同一 balanced IP。"
      expected: "旧网卡不再持有 VIP，新集群能够正常绑定并提供高可用入口。"
      evidence: "网卡地址、keepalived 状态和入口连通性"
provenance:
  sources:
    -
      id: "source-31"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 31
      excerptFields:
        问题: "balanced IP 无法重复使用"
        根因: "删除时没有清理 keepalived master 网卡上的 VIP"
        处置: "增加删除清理逻辑"
retrieval:
  keywords:
    - "balanced ip"
    - "VIP"
    - "keepalived"
    - "清理"
causes:
  -
    statement: "删除流程遗漏网卡上的历史 balanced IP。"
    certainty: "reported"
    evidenceRefs:
      - "source-31"
---

# FM-DEPLOY-024-BALANCED-IP-NOT-CLEANED：集群删除未清理 balanced IP 导致 VIP 无法复用

## 机制说明

集群删除时没有从 keepalived master 网卡清理 balanced IP，导致该 VIP 后续无法被新集群重复使用。

- 删除流程遗漏网卡上的历史 balanced IP。

## 适用与排除分析

当前范围来自事故记录。使用时必须核对目标版本、组件、部署模式和现场证据；只有症状相似而根因证据不成立时，不得确认命中。

## 正反例

- 正例：来源症状与根因相关的日志、配置、状态或代码证据同时成立。
- 反例：相似症状由其他环境依赖、组件或操作引起。

## 审核问题

- 根因是否已由目标版本代码或修复 PR 证实？
- 是否需要补充检测、修复和验证步骤后再晋级？
- 多来源条目是否属于同一故障机制？

## 来源说明

- 网上问题.csv 物理行 31
