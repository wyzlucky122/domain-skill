---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-046-NODE-IDENTITY-DRIFT-BLOCKS-SELF-MANAGEMENT
  title: 主机名与节点身份文件漂移阻塞管理集群纳管自身
  status: draft
classification:
  domain: install-deploy
  category: functional
  confidence:
    level: likely
    basis: 三条连续问题记录描述了身份字段、覆盖路径和纳管失败结果，仍需核对目标分支实现
scope:
  lifecycle: [management-plane-install]
  components: [cluster-api-provider-bke, bkeagent-launcher, BKENode]
  versions: [gh-25.12]
summary: 安装流程、BKENode hostname 与 /etc/bkeagent/node 对节点身份的来源不一致时，launcher 覆盖身份文件，后续证书收集或纳管校验因名称不一致而失败。
symptoms:
  - statement: 管理集群纳管自身失败，BKECluster 长期处于非 Healthy 状态
    evidenceRefs: [source-hostname, source-launcher, source-node-file]
causes:
  - statement: 安装过程修改宿主机 hostname，或 launcher 再次读取宿主机 hostname 覆盖 /etc/bkeagent/node，使其与 BKENode.hostname 不一致。
    certainty: reported
    evidenceRefs: [source-hostname, source-launcher]
  - statement: bkeagent 重启时按字段长度重写 node 文件，破坏了纳管流程预期的统一身份。
    certainty: reported
    evidenceRefs: [source-node-file]
signals:
  - type: "config"
    value: "宿主机 hostname、BKENode.hostname 与 /etc/bkeagent/node 内容不一致"
detection:
  steps:
    - action: "在安装、agent 重启和纳管自身各阶段对比宿主机名、kubelet hostname-override、BKENode 与 agent node 文件。"
      expected: "故障成立时某阶段重新从宿主机名覆盖身份文件，导致后续关联键变化。"
      evidence: "hostname、启动参数、BKENode、node 文件和纳管日志"
remediation:
  fixes:
    - "定义并统一使用唯一节点身份来源；不要为 Kubernetes Node 命名改写宿主机 hostname，也不要由 launcher 无条件覆盖 node 文件。"
  riskNotes:
    - "迁移已有节点身份可能影响证书和资源绑定，需设计兼容与回滚。"
verification:
  steps:
    - action: "在宿主机名与 Kubernetes Node 名不同的 3 master 场景安装、重启 agent 并纳管自身。"
      expected: "宿主机名保持不变，Kubernetes 与 agent 身份稳定一致，纳管及后续升级成功。"
      evidence: "各阶段身份快照、资源绑定和生命周期任务"
provenance:
  sources:
    - id: source-hostname
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 3, section: 工行2512版本问题合入记录}
      url: https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/324
    - id: source-launcher
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 4, section: 工行2512版本问题合入记录}
      url: https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/336
    - id: source-node-file
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 5, section: 工行2512版本问题合入记录}
      url: https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/349
retrieval:
  keywords: [hostname, hostname-override, /etc/bkeagent/node, 纳管自身, BKENode, 身份不一致]
---

# FM-DEPLOY-046：主机名与节点身份文件漂移阻塞管理集群纳管自身

## 机制说明

宿主机名称、Kubernetes Node 名称和 bkeagent 节点标识是不同对象。流程若在多个阶段从不同来源重建同一身份，会使证书、BKENode 和 agent 的关联键失配。

## 适用与排除分析

应同时核对宿主机 hostname、BKENode.hostname、kubelet `--hostname-override` 和 `/etc/bkeagent/node`。仅显示名称不同但纳管关联键一致时不能确认命中。

## 审核问题

- 当前版本的唯一节点身份来源是什么？
- 重启、纳管自身和证书收集是否都保持该身份不变？
