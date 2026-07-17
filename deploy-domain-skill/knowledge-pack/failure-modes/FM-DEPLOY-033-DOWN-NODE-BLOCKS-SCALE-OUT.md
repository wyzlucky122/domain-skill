---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-033-DOWN-NODE-BLOCKS-SCALE-OUT"
  title: "已有下电节点阻塞其他节点扩容"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "functional"
  confidence:
    level: "likely"
    basis: "版本问题记录给出症状和根因摘要，仍需结合关联 Issue、PR 与目标版本代码审核"
scope:
  lifecycle:
    - "scale-out"
  components:
    - "cluster-api-provider-bke"
    - "bkeagent"
summary: "集群已有 worker 下电时，扩容操作向所有节点下发 bkeagent ping；异常节点无法执行命令，导致新增节点扩容被阻塞。"
symptoms:
  -
    statement: "worker 下电会阻塞后续节点扩容"
    evidenceRefs:
      - "source-23"
causes:
  -
    statement: "扩容错误地依赖所有存量节点响应，而不是只操作新增节点。"
    certainty: "reported"
    evidenceRefs:
      - "source-23"
signals:
  - type: "behavior"
    value: "扩容任务向全部存量节点发送 ping，下电 worker 无响应并阻塞新增节点"
detection:
  steps:
    - action: "检查扩容 Command 的目标节点集合，并与本次新增节点和存量 NotReady 节点对比。"
      expected: "故障成立时命令包含与本次扩容无关的下电节点，任务等待其响应。"
      evidence: "Command 目标、BKENode 状态和控制器日志"
remediation:
  fixes:
    - "将扩容连通性和 agent 检查限定到新增或本次确需操作的节点；参考 Issue #195 / PR #291。"
  riskNotes:
    - "如果某阶段确实依赖全量节点，需显式定义降级与阻断策略，不能静默忽略。"
verification:
  steps:
    - action: "在保留一个下电 worker 的情况下扩容新节点。"
      expected: "新增节点能够完成扩容，异常存量节点保持明确告警且不会错误参与命令。"
      evidence: "扩容任务、Command 目标和集群状态"
provenance:
  sources:
    -
      id: "source-23"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 23
      excerptFields:
        问题: "worker 下电会阻塞后续节点扩容"
        根因: "扩容向全部节点下发 ping，异常节点无法响应"
        处置: "Issue #195 / PR #291"
retrieval:
  keywords:
    - "下电节点"
    - "扩容阻塞"
    - "bkeagent ping"
---

# FM-DEPLOY-033-DOWN-NODE-BLOCKS-SCALE-OUT：已有下电节点阻塞其他节点扩容

## 机制说明

集群已有 worker 下电时，扩容操作向所有节点下发 bkeagent ping；异常节点无法执行命令，导致新增节点扩容被阻塞。

- 扩容错误地依赖所有存量节点响应，而不是只操作新增节点。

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

- 相比2512版本问题记录.csv 物理行 23
