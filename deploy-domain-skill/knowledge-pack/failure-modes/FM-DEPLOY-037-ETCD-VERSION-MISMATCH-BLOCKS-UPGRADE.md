---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-037-ETCD-VERSION-MISMATCH-BLOCKS-UPGRADE"
  title: "纳管自身未保存 etcd 版本导致升级预拉错误镜像"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "functional"
  confidence:
    level: "likely"
    basis: "版本问题记录给出症状和根因摘要，仍需结合关联 Issue、PR 与目标版本代码审核"
scope:
  lifecycle:
    - "upgrade"
  components:
    - "cluster-api-provider-bke"
    - "etcd"
    - "management-cluster"
summary: "管理集群纳管自身时未记录实际 etcd 版本，升级阶段使用默认版本并预拉不存在的镜像，阻塞 Kubernetes 升级。"
symptoms:
  -
    statement: "管理集群升级因预拉 etcd 镜像失败而阻塞"
    evidenceRefs:
      - "source-29"
causes:
  -
    statement: "纳管自身流程缺少 etcd 版本，后续回退到默认 3.5.21-of.1。"
    certainty: "reported"
    evidenceRefs:
      - "source-29"
signals:
  - type: "event"
    value: "管理集群升级预拉 etcd 镜像失败，所用版本为默认 3.5.21-of.1 而非当前实际版本"
detection:
  steps:
    - action: "对比纳管资源保存的 etcd 版本、运行中 etcd 镜像、升级计划和预拉取镜像引用。"
      expected: "故障成立时纳管信息缺少实际版本，升级逻辑回退到不匹配默认值。"
      evidence: "BKECluster/BKENode、运行中镜像、升级日志和拉取事件"
remediation:
  fixes:
    - "纳管自身时发现并保存实际 etcd 版本，升级前校验目标镜像在制品仓可用；结合 Issue #203 审核修复。"
  riskNotes:
    - "不得仅把默认版本改成另一个常量，版本必须来自受信的集群事实或版本清单。"
verification:
  steps:
    - action: "纳管现有管理集群后执行 Kubernetes 升级预检和升级。"
      expected: "升级计划使用实际兼容的 etcd 版本，镜像预拉成功且 etcd 数据健康。"
      evidence: "升级计划、镜像摘要、etcd 健康和升级结果"
provenance:
  sources:
    -
      id: "source-29"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 29
      excerptFields:
        问题: "管理集群升级因预拉 etcd 镜像失败而阻塞"
        根因: "纳管自身未给定 etcd 版本，使用错误默认值"
        处置: "Issue #203"
retrieval:
  keywords:
    - "etcd版本"
    - "升级"
    - "预拉镜像"
    - "纳管自身"
---

# FM-DEPLOY-037-ETCD-VERSION-MISMATCH-BLOCKS-UPGRADE：纳管自身未保存 etcd 版本导致升级预拉错误镜像

## 机制说明

管理集群纳管自身时未记录实际 etcd 版本，升级阶段使用默认版本并预拉不存在的镜像，阻塞 Kubernetes 升级。

- 纳管自身流程缺少 etcd 版本，后续回退到默认 3.5.21-of.1。

## 适用与排除分析

当前范围来自版本问题记录，必须结合关联 Issue、PR、目标分支和现场证据审核。相似症状但根因不成立时不得确认命中。

## 正反例

- 正例：事故症状与对应的状态、配置、日志或代码机制同时成立。
- 反例：仅阶段或组件名称相同，没有本条根因证据。

## 审核问题

- 关联 Issue 与 PR 是否确实支持当前根因？
- 影响范围、修复版本和回归场景是否完整？
- 是否需要补充检测、修复和验证步骤？

## 来源说明

- 相比2512版本问题记录.csv 物理行 29
