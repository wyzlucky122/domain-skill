---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-039-FAILED-WORKER-NOT-MARKED-NEEDSKIP"
  title: "异常 worker 未设置 needskip 导致集群最终 unhealthy"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "functional"
  confidence:
    level: "likely"
    basis: "版本问题记录给出症状和根因摘要，仍需结合关联 Issue、PR 与目标版本代码审核"
scope:
  lifecycle:
    - "workload-cluster-install"
  components:
    - "cluster-api-provider-bke"
    - "EnsureWorkerJoin"
summary: "worker 异常时预期加入失败并设置 needskip，以免阻塞集群创建；实际 worker 被加入且未设置 needskip，后续 Pod 检查使集群状态变为 unhealthy。"
symptoms:
  -
    statement: "模拟 worker 异常后未设置 needskip，集群最终 unhealthy"
    evidenceRefs:
      - "source-32"
causes:
  -
    statement: "异常 worker 的加入或 needskip 状态转换没有按设计执行。"
    certainty: "reported"
    evidenceRefs:
      - "source-32"
signals:
  - type: "status"
    value: "异常 worker 未进入 needskip/失败终态，仍参与后续 Pod 健康检查并使集群 unhealthy"
detection:
  steps:
    - action: "按节点关联 EnsureWorkerJoin 结果、needskip 字段、加入结果和后续 Pod 检查。"
      expected: "故障成立时 worker 已满足异常条件却未设置 needskip，或被错误加入集群。"
      evidence: "BKENode 状态、控制器日志、Node 列表和 Pod 检查"
remediation:
  fixes:
    - "修正异常 worker 的加入与 needskip 状态转换，使失败节点不被当作正常节点进入后续检查。"
  riskNotes:
    - "needskip 只能用于设计允许跳过的节点，不能掩盖必须成功的控制面或最小容量要求。"
verification:
  steps:
    - action: "注入 worker DNS/网络失败并执行 1 master 1 worker 创建。"
      expected: "异常 worker 进入明确失败或 needskip 状态，集群最终状态符合拓扑容忍策略。"
      evidence: "节点状态、needskip、集群状态和事件"
provenance:
  sources:
    -
      id: "source-32"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 32
      excerptFields:
        问题: "模拟 worker 异常后未设置 needskip，集群最终 unhealthy"
        根因: "异常节点状态转换不符合预期"
retrieval:
  keywords:
    - "needskip"
    - "EnsureWorkerJoin"
    - "worker异常"
    - "unhealthy"
---

# FM-DEPLOY-039-FAILED-WORKER-NOT-MARKED-NEEDSKIP：异常 worker 未设置 needskip 导致集群最终 unhealthy

## 机制说明

worker 异常时预期加入失败并设置 needskip，以免阻塞集群创建；实际 worker 被加入且未设置 needskip，后续 Pod 检查使集群状态变为 unhealthy。

- 异常 worker 的加入或 needskip 状态转换没有按设计执行。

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

- 相比2512版本问题记录.csv 物理行 32
