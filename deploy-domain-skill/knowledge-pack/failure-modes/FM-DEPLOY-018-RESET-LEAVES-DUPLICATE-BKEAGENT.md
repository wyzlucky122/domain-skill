---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-018-RESET-LEAVES-DUPLICATE-BKEAGENT"
  title: "reset 后残留 bkeagent 与重建配置重复启动"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "usage"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "uninstall"
    - "workload-cluster-install"
  components:
    - "bkeadm"
    - "bkeagent"
    - "BKECluster"
  versions:
    - "1021"
summary: "安装失败后执行 bke reset 再复用原 BKECluster 配置，节点残留的 bkeagent 与配置中的 launcher 再次启动 agent，形成重复实例并报错。"
symptoms:
  -
    statement: "reset 后重新创建集群出现两个 bkeagent"
    evidenceRefs:
      - "source-71"
signals:
  - type: "behavior"
    value: "reset 后同一节点同时存在残留 bkeagent 和配置中的 launcher 新建实例"
detection:
  steps:
    - action: "保存 reset 前后进程、Pod、systemd、BKECluster launcher 配置和 agent 身份信息。"
      expected: "故障成立时旧 agent 未被清理，而重建配置仍会再次启动 agent。"
      evidence: "进程/Pod 列表、systemd 状态和 BKECluster 配置"
remediation:
  fixes:
    - "在产品 reset 与重建流程中明确 bkeagent 的保留语义，并在重试前校验 launcher 与存量 agent 不会重复。"
  riskNotes:
    - "原材料未给出可通用执行的删除命令；清理 agent 或资源必须确认所属集群并获得授权。"
verification:
  steps:
    - action: "按支持流程执行 reset 后复用或重新生成配置进行重建。"
      expected: "每个节点仅存在一个受当前集群纳管的 bkeagent，安装命令不再因重复实例失败。"
      evidence: "agent 进程/Pod、节点身份和重建任务状态"
provenance:
  sources:
    -
      id: "source-71"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 71
      excerptFields:
        问题: "reset 后重新创建集群出现两个 bkeagent"
        根因: "reset 未清理 agent，配置仍含 launcher"
        处置: "文档需说明关键字段与重建校验"
retrieval:
  keywords:
    - "bke reset"
    - "bkeagent"
    - "launcher"
    - "重复agent"
causes:
  -
    statement: "reset 不清理节点 bkeagent，同时复用配置仍包含 bkeagent launcher。"
    certainty: "reported"
    evidenceRefs:
      - "source-71"
---

# FM-DEPLOY-018-RESET-LEAVES-DUPLICATE-BKEAGENT：reset 后残留 bkeagent 与重建配置重复启动

## 机制说明

安装失败后执行 bke reset 再复用原 BKECluster 配置，节点残留的 bkeagent 与配置中的 launcher 再次启动 agent，形成重复实例并报错。

- reset 不清理节点 bkeagent，同时复用配置仍包含 bkeagent launcher。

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

- 网上问题.csv 物理行 71
