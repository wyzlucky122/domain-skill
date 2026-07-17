---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-055-ADMIN-KUBECONFIG-BYPASSES-HA-ENDPOINT
  title: HA 集群 admin.conf 指向本机 master 而非 F5 入口
  status: draft
classification:
  domain: install-deploy
  category: functional
  confidence:
    level: likely
    basis: 现场记录给出拓扑、具体字段和不同节点间的配置差异，仍需核对生成逻辑与修复版本
scope:
  lifecycle: [workload-cluster-install, operations]
  components: [kubeadm, admin.conf, F5, kube-apiserver]
  deploymentModes: [high-availability]
summary: F5 高可用集群的 master 节点 admin.conf server 指向当前 master IP，而不是 F5 虚拟地址，外部平台复制该 kubeconfig 后绕过高可用入口。
symptoms:
  - statement: master 节点 admin.conf 指向自身 IP，而 worker 节点配置指向 F5 地址
    evidenceRefs: [source-admin-f5]
effects:
  - statement: 外部管理平台使用复制出的 admin.conf 时绑定单个 master 地址
    evidenceRefs: [source-admin-f5]
causes:
  - statement: master 侧 admin.conf 沿用本机端点生成逻辑，没有统一使用 control-plane endpoint。
    certainty: reported
    evidenceRefs: [source-admin-f5]
signals:
  - type: "config"
    value: "HA master 节点 admin.conf 的 clusters[].cluster.server 指向本机 IP，而非 F5 虚拟地址"
detection:
  steps:
    - action: "对比各节点 admin.conf server、集群 control-plane endpoint、F5 地址和证书 SAN。"
      expected: "故障成立时可分发的 admin.conf 绑定单个 master，且与声明的 HA 入口不一致。"
      evidence: "kubeconfig、集群配置、F5 配置和证书解析"
remediation:
  workarounds:
    - "现场记录的临时处理是复制 admin.conf 后将 server 改为已验证可达且被证书覆盖的 F5 地址。"
  fixes:
    - "明确可分发 kubeconfig 的生成语义，使 HA 集群统一使用 control-plane endpoint。"
  riskNotes:
    - "修改 endpoint 前必须确认 F5 健康检查、网络可达和证书 SAN，不能只替换字符串。"
verification:
  steps:
    - action: "从外部管理平台使用生成的 admin.conf 访问集群，并模拟单个 master 不可用。"
      expected: "kubeconfig 指向 F5，证书校验成功，单 master 故障时 API 访问仍可用。"
      evidence: "kubeconfig、TLS 结果、API 请求和故障切换记录"
provenance:
  sources:
    - id: source-admin-f5
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 20, section: 6.25号现场支撑问题记录}
retrieval:
  keywords: [admin.conf, server, F5, control-plane-endpoint, master-IP, 高可用, kubeconfig]
---

# FM-DEPLOY-055：HA 集群 admin.conf 指向本机 master 而非 F5 入口

## 机制说明

高可用控制面的客户端配置应使用稳定入口。把本机地址写入可分发 kubeconfig，会将客户端可用性重新绑定到单个 master。

## 适用与排除分析

核对 `clusters[].cluster.server`、F5 地址和集群声明的 endpoint。专供本机维护且明确不外发的 kubeconfig 可能有不同语义，需结合产品约定判断。

## 审核问题

- 哪些 kubeconfig 是本机专用，哪些允许外部平台分发？
- 证书 SAN 是否覆盖 F5 地址？
