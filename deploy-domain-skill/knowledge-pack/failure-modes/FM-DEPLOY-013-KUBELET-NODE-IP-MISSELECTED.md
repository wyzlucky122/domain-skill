---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-013-KUBELET-NODE-IP-MISSELECTED"
  title: "kubelet node-ip 误选其他节点地址"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "functional"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "workload-cluster-install"
  components:
    - "kubelet"
    - "cluster-api-provider-bke"
  deploymentModes:
    - "offline"
  versions:
    - "rc.2"
    - "v25.09"
summary: "节点地址选择不精确时，worker kubelet 的 node-ip 可能绑定 master 或较短的相似 IP，导致 kubelet 无法正常上报节点状态。"
symptoms:
  -
    statement: "相似 IP 地址发生子串误匹配，kubelet 绑定错误 node-ip"
    evidenceRefs:
      - "source-30"
  -
    statement: "离线安装中 worker kubelet node-ip 指向 master"
    evidenceRefs:
      - "source-47"
signals:
  - type: "config"
    value: "kubelet --node-ip 或 Node InternalIP 指向其他节点，或相似 IP 被子串匹配"
detection:
  steps:
    - action: "在每个节点对比本机接口地址、kubelet 启动参数和 Kubernetes Node InternalIP。"
      expected: "故障成立时 node-ip 不属于当前节点，或选择逻辑把较短 IP 当作另一地址的子串。"
      evidence: "ip addr、kubelet 参数、Node status 和安装日志"
remediation:
  fixes:
    - "将地址选择改为规范化后的精确 IP 匹配，并确保每个节点使用自身地址生成 kubelet 参数。"
  riskNotes:
    - "多网卡场景需按明确的网络选择规则判断，不能简单取第一个地址。"
verification:
  steps:
    - action: "使用包含相似 IP 和多节点地址的用例重新安装或扩容。"
      expected: "每个 kubelet 注册到自身预期 IP，Node 状态正常且没有地址串用。"
      evidence: "kubelet 参数、Node InternalIP 和 Ready 状态"
provenance:
  sources:
    -
      id: "source-30"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 30
      excerptFields:
        问题: "相似 IP 地址发生子串误匹配，kubelet 绑定错误 node-ip"
        根因: "IP 匹配使用 contains 而非精确匹配"
        处置: "修改为精确地址匹配"
    -
      id: "source-47"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 47
      excerptFields:
        问题: "离线安装中 worker kubelet node-ip 指向 master"
        根因: "kubelet 参数使用 master 地址而非本地节点地址"
        处置: "增加日志；环境重装后未复现"
retrieval:
  keywords:
    - "kubelet"
    - "node-ip"
    - "contains"
    - "节点状态"
causes:
  -
    statement: "地址匹配使用子串 contains，或生成配置错误复用了 master 地址。"
    certainty: "reported"
    evidenceRefs:
      - "source-30"
      - "source-47"
---

# FM-DEPLOY-013-KUBELET-NODE-IP-MISSELECTED：kubelet node-ip 误选其他节点地址

## 机制说明

节点地址选择不精确时，worker kubelet 的 node-ip 可能绑定 master 或较短的相似 IP，导致 kubelet 无法正常上报节点状态。

- 地址匹配使用子串 contains，或生成配置错误复用了 master 地址。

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

- 网上问题.csv 物理行 30
- 网上问题.csv 物理行 47
