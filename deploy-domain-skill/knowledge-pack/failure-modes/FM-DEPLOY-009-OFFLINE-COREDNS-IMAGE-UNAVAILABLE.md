---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-009-OFFLINE-COREDNS-IMAGE-UNAVAILABLE"
  title: "离线环境 CoreDNS 镜像不可用导致引导服务异常"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "functional"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "bootstrap"
  components:
    - "coredns"
    - "installer-website"
    - "offline-registry"
  deploymentModes:
    - "offline"
  versions:
    - "rc.2"
    - "k8s-1.28.8-rc3"
summary: "离线部署或节点重启后，CoreDNS 镜像没有正确指向本地可用仓库，导致 CoreDNS 异常并连带影响 installer-website。"
symptoms:
  -
    statement: "节点重启后 CoreDNS 异常，installer-website CrashLoopBackOff"
    evidenceRefs:
      - "source-10"
  -
    statement: "重定向后 CoreDNS 没有拉取到镜像"
    evidenceRefs:
      - "source-40"
signals:
  - type: "status"
    value: "CoreDNS 出现镜像拉取失败，关联 installer-website 进入 CrashLoopBackOff"
detection:
  steps:
    - action: "检查 CoreDNS Pod 的镜像引用、拉取事件和容器运行时日志，并核对该镜像是否已重定向到本地仓库。"
      expected: "故障成立时，镜像不可从离线环境访问，或引用仍指向未被重定向的第三方仓库。"
      evidence: "Pod 状态、事件、镜像引用和容器运行时日志"
remediation:
  workarounds:
    - "原材料记录的临时方案是使用引导节点自身仓库提供 CoreDNS 镜像。"
  fixes:
    - "将 CoreDNS 镜像改为离线环境中实际可用的本地镜像并重建 Pod。"
  riskNotes:
    - "变更前必须确认镜像版本和摘要与目标发行版兼容。"
verification:
  steps:
    - action: "在离线安装和引导节点重启场景重新拉起 CoreDNS。"
      expected: "CoreDNS Ready，镜像不再拉取失败，installer-website 可正常启动。"
      evidence: "Pod 状态、事件和页面访问结果"
provenance:
  sources:
    -
      id: "source-10"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 10
      excerptFields:
        问题: "节点重启后 CoreDNS 异常，installer-website CrashLoopBackOff"
        根因: "CoreDNS 镜像拉取失败"
        处置: "修改为可用的本地 CoreDNS 镜像并重建 Pod"
    -
      id: "source-40"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 40
      excerptFields:
        问题: "重定向后 CoreDNS 没有拉取到镜像"
        根因: "第三方 CoreDNS 镜像没有重定向到本地引导仓库"
        处置: "临时使用引导节点自身仓库"
retrieval:
  keywords:
    - "coredns"
    - "离线镜像"
    - "镜像重定向"
    - "CrashLoopBackOff"
causes:
  -
    statement: "CoreDNS 镜像拉取失败，或第三方镜像重定向未覆盖本地引导仓库。"
    certainty: "reported"
    evidenceRefs:
      - "source-10"
      - "source-40"
---

# FM-DEPLOY-009-OFFLINE-COREDNS-IMAGE-UNAVAILABLE：离线环境 CoreDNS 镜像不可用导致引导服务异常

## 机制说明

离线部署或节点重启后，CoreDNS 镜像没有正确指向本地可用仓库，导致 CoreDNS 异常并连带影响 installer-website。

- CoreDNS 镜像拉取失败，或第三方镜像重定向未覆盖本地引导仓库。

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

- 网上问题.csv 物理行 10
- 网上问题.csv 物理行 40
