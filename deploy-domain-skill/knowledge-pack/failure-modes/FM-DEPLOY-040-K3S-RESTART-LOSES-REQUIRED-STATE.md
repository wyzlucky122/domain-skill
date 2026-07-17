---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-040-K3S-RESTART-LOSES-REQUIRED-STATE"
  title: "节点重启后 k3s 丢失必需文件和 kubeconfig 状态"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "reliability"
  confidence:
    level: "likely"
    basis: "事故记录给出症状与原因摘要，仍需结合目标版本代码审核"
scope:
  lifecycle:
    - "bootstrap"
    - "operations"
  components:
    - "k3s"
    - "kubeconfig"
    - "webhook"
summary: "磁盘压力导致节点重启后，k3s 依赖的 webhook 文件缺失且 kubeconfig 被重置，使引导集群无法恢复。"
symptoms:
  -
    statement: "安装附加组件后磁盘压力导致集群崩溃，重启后 k3s 无法启动"
    evidenceRefs:
      - "source-51"
causes:
  -
    statement: "k3s 容器重建时依赖文件和配置没有持久化到稳定位置。"
    certainty: "reported"
    evidenceRefs:
      - "source-51"
signals:
  - type: "config"
    value: "节点重启后 webhook 文件缺失且 k3s.yaml 被重置，k3s 无法启动"
detection:
  steps:
    - action: "比较重启前后的 k3s 挂载、webhook 文件、kubeconfig 内容和容器启动日志。"
      expected: "故障成立时必需文件未持久化或被错误挂载覆盖，重建后状态丢失。"
      evidence: "文件摘要、mount、容器配置和 k3s 日志"
remediation:
  fixes:
    - "取消会覆盖必需状态的错误挂载，并将 webhook 与 kubeconfig 等恢复所需配置持久化到稳定位置。"
  riskNotes:
    - "恢复或替换 kubeconfig 前必须备份并核对集群身份，避免连接到错误集群。"
verification:
  steps:
    - action: "在受控磁盘压力后重启节点和 k3s 容器。"
      expected: "必需文件与 kubeconfig 保持一致，k3s 自动恢复，已有引导集群资源仍可访问。"
      evidence: "文件摘要、k3s 状态和集群资源"
provenance:
  sources:
    -
      id: "source-51"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 51
      excerptFields:
        问题: "安装附加组件后磁盘压力导致集群崩溃，重启后 k3s 无法启动"
        根因: "webhook 文件缺失且 k3s.yaml 被重置"
        处置: "历史整改包括取消错误挂载并设计配置持久化"
retrieval:
  keywords:
    - "k3s"
    - "kubeconfig重置"
    - "webhook"
    - "节点重启"
---

# FM-DEPLOY-040-K3S-RESTART-LOSES-REQUIRED-STATE：节点重启后 k3s 丢失必需文件和 kubeconfig 状态

## 机制说明

磁盘压力导致节点重启后，k3s 依赖的 webhook 文件缺失且 kubeconfig 被重置，使引导集群无法恢复。

## 适用与排除分析

当前范围来自事故记录；必须结合目标版本和现场证据审核。

## 正反例

- 正例：症状与结构化根因证据同时成立。
- 反例：只有相似报错而根因不同。

## 审核问题

- 根因与修复是否已由代码证实？
- 是否需要补充检测、修复与验证步骤？

## 来源说明

- 网上问题.csv 物理行 51
