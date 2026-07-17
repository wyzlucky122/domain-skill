---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-025-CALICO-COREDNS-INSTALL-ORDER-RACE"
  title: "Calico 与 CoreDNS 安装顺序竞争导致 Pod 网段不一致"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "reliability"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "addon-install"
  components:
    - "calico"
    - "coredns"
  versions:
    - "v25.09"
summary: "网络不佳时 Calico 可能晚于 CoreDNS 安装，导致 Pod 网段或网络初始化状态不一致，出现登录登出和监控组件异常。"
symptoms:
  -
    statement: "登录后短时间登出，alertmanager 仅部分正常"
    evidenceRefs:
      - "source-79"
signals:
  - type: "status"
    value: "网络较差时 CoreDNS 等依赖网络的 Pod 先启动，而 Calico 尚未 Ready，随后出现网段或组件状态异常"
detection:
  steps:
    - action: "按时间线对比 Calico 安装完成、CNI Ready、CoreDNS 启动和异常组件事件。"
      expected: "故障成立时依赖网络的组件早于 Calico 就绪，异常与安装顺序一致。"
      evidence: "Pod 事件、控制器日志、CNI 配置和 Pod 网段"
remediation:
  fixes:
    - "在安装编排中明确 Calico/CNI 就绪是 CoreDNS 等网络依赖组件的前置条件，并增加超时与错误状态。"
  riskNotes:
    - "不能只依赖固定 sleep；应使用可验证的 CNI 就绪条件。"
verification:
  steps:
    - action: "在受控的慢网络环境重复安装并观察组件顺序。"
      expected: "Calico Ready 后才启动依赖组件，Pod 网段一致，登录和监控组件稳定。"
      evidence: "事件时间线、Pod IP/网段和组件健康状态"
provenance:
  sources:
    -
      id: "source-79"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 79
      excerptFields:
        问题: "登录后短时间登出，alertmanager 仅部分正常"
        根因: "Calico 与 CoreDNS 未规定安装顺序，网络差时发生竞态"
        处置: "限制安装顺序并增加可诊断性"
retrieval:
  keywords:
    - "calico"
    - "coredns"
    - "安装顺序"
    - "Pod网段"
causes:
  -
    statement: "安装编排没有强制 Calico 在依赖网络的 CoreDNS 等组件之前完成。"
    certainty: "reported"
    evidenceRefs:
      - "source-79"
---

# FM-DEPLOY-025-CALICO-COREDNS-INSTALL-ORDER-RACE：Calico 与 CoreDNS 安装顺序竞争导致 Pod 网段不一致

## 机制说明

网络不佳时 Calico 可能晚于 CoreDNS 安装，导致 Pod 网段或网络初始化状态不一致，出现登录登出和监控组件异常。

- 安装编排没有强制 Calico 在依赖网络的 CoreDNS 等组件之前完成。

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

- 网上问题.csv 物理行 79
