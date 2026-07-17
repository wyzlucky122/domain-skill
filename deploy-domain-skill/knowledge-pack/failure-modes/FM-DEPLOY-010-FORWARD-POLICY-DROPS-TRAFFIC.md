---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-010-FORWARD-POLICY-DROPS-TRAFFIC"
  title: "FORWARD 默认 DROP 导致跨节点访问和镜像拉取失败"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "environment"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "operations"
    - "scale-out"
  components:
    - "iptables"
    - "bootstrap-node"
    - "worker-node"
  deploymentModes:
    - "offline"
  versions:
    - "rc.3"
summary: "引导节点 FORWARD 链策略被设置为 DROP 后，非本机流量被丢弃，表现为其他节点无法访问前端或镜像端口。"
symptoms:
  -
    statement: "前端只能在引导节点本机访问，其他节点无法访问"
    evidenceRefs:
      - "source-12"
  -
    statement: "共部署场景重启后 worker 无法连接引导节点 40443，镜像拉取失败"
    evidenceRefs:
      - "source-15"
  -
    statement: "共部署场景重启后 worker 无法连接 40443"
    evidenceRefs:
      - "source-49"
signals:
  - type: "config"
    value: "iptables FORWARD 默认策略为 DROP，跨节点到 40443 等端口失败而本机访问正常"
detection:
  steps:
    - action: "分别从引导节点本机和其他节点访问同一目标端口，并检查 FORWARD 默认策略与命中计数。"
      expected: "故障成立时本机访问成功、跨节点失败，且 FORWARD DROP 规则或计数与失败流量一致。"
      evidence: "连通性结果、iptables 规则与计数"
remediation:
  fixes:
    - "在获得授权并确认安全基线后，恢复符合部署网络设计的 FORWARD 策略或精确放通所需流量。"
  riskNotes:
    - "不得直接清空生产防火墙规则；需保存变更前规则并确认规则来源。"
verification:
  steps:
    - action: "从 worker 和外部访问方重新验证前端、40443 与镜像仓链路。"
      expected: "跨节点访问和镜像拉取恢复，本机访问保持正常，非目标流量未被意外放通。"
      evidence: "端口探测、镜像拉取结果和防火墙规则"
provenance:
  sources:
    -
      id: "source-12"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 12
      excerptFields:
        问题: "前端只能在引导节点本机访问，其他节点无法访问"
        根因: "引导节点 FORWARD 被置为 DROP"
        处置: "检查 FORWARD 规则并在授权后恢复正确策略"
    -
      id: "source-15"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 15
      excerptFields:
        问题: "共部署场景重启后 worker 无法连接引导节点 40443，镜像拉取失败"
        根因: "引导节点 FORWARD 被置为 DROP"
        处置: "补充网络定位和规避说明"
    -
      id: "source-49"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 49
      excerptFields:
        问题: "共部署场景重启后 worker 无法连接 40443"
        根因: "根因未定位；与已确认 FORWARD DROP 症状相似"
        处置: "系统重装，无日志"
retrieval:
  keywords:
    - "iptables"
    - "FORWARD DROP"
    - "40443"
    - "跨节点访问"
causes:
  -
    statement: "引导节点 iptables FORWARD 默认策略为 DROP。"
    certainty: "reported"
    evidenceRefs:
      - "source-12"
      - "source-15"
      - "source-49"
---

# FM-DEPLOY-010-FORWARD-POLICY-DROPS-TRAFFIC：FORWARD 默认 DROP 导致跨节点访问和镜像拉取失败

## 机制说明

引导节点 FORWARD 链策略被设置为 DROP 后，非本机流量被丢弃，表现为其他节点无法访问前端或镜像端口。

- 引导节点 iptables FORWARD 默认策略为 DROP。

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

- 网上问题.csv 物理行 12
- 网上问题.csv 物理行 15
- 网上问题.csv 物理行 49
