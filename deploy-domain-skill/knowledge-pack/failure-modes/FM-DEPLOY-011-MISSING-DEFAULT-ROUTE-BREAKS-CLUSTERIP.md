---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-011-MISSING-DEFAULT-ROUTE-BREAKS-CLUSTERIP"
  title: "节点缺少默认路由导致 ClusterIP 与 Calico 不可用"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "environment"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "precheck"
    - "workload-cluster-install"
  components:
    - "calico"
    - "kube-apiserver"
    - "node-network"
  versions:
    - "rc.3"
summary: "节点没有默认路由时，发往非本地网段的 ClusterIP 流量无法正确转发，Calico 无法访问 kube-apiserver 并启动失败。"
symptoms:
  -
    statement: "Pod 无法访问 ClusterIP，Calico 无法正常启动"
    evidenceRefs:
      - "source-17"
signals:
  - type: "command-output"
    value: "ip route 未显示有效 default 路由，Pod 到 ClusterIP 及 Calico 到 kube-apiserver 失败"
detection:
  steps:
    - action: "在故障节点检查路由表，并分别测试节点到 kube-apiserver 实际地址和 ClusterIP 的路径。"
      expected: "故障成立时缺少默认路由，非本地网段或 ClusterIP 路径不可达。"
      evidence: "ip route、路由探测、Calico 日志和 Pod 连通性"
remediation:
  fixes:
    - "依据现场网络设计配置正确的默认网关；安装前将默认路由纳入环境预检。"
  riskNotes:
    - "不得猜测网关地址，必须由网络拓扑或网络负责人确认。"
verification:
  steps:
    - action: "重新启动或等待 Calico 调谐后验证 ClusterIP 和跨节点 Pod 通信。"
      expected: "Calico Ready，Pod 可访问 kube-apiserver ClusterIP，路由在节点重启后仍存在。"
      evidence: "Calico 状态、Pod 连通性和重启后的路由表"
provenance:
  sources:
    -
      id: "source-17"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 17
      excerptFields:
        问题: "Pod 无法访问 ClusterIP，Calico 无法正常启动"
        根因: "节点缺少默认路由，Calico 无法通过 ClusterIP 访问 kube-apiserver"
        处置: "安装前检查并按实际网关配置默认路由"
retrieval:
  keywords:
    - "默认路由"
    - "ClusterIP"
    - "Calico"
    - "kube-apiserver"
causes:
  -
    statement: "节点网络配置缺少默认路由。"
    certainty: "reported"
    evidenceRefs:
      - "source-17"
---

# FM-DEPLOY-011-MISSING-DEFAULT-ROUTE-BREAKS-CLUSTERIP：节点缺少默认路由导致 ClusterIP 与 Calico 不可用

## 机制说明

节点没有默认路由时，发往非本地网段的 ClusterIP 流量无法正确转发，Calico 无法访问 kube-apiserver 并启动失败。

- 节点网络配置缺少默认路由。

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

- 网上问题.csv 物理行 17
