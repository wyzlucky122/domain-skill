---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-027-POSTCHECK-SKIPS-BOOTSTRAP-NODES"
  title: "后置校验遗漏 bootstrap 阶段节点"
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
    - "post-check"
summary: "管理集群拉起业务集群时，存在 bootstrap 阶段节点会使后置校验被错误跳过。"
symptoms:
  -
    statement: "bootstrap 阶段节点存在时后置校验被跳过"
    evidenceRefs:
      - "source-6"
causes:
  -
    statement: "是否执行后置校验的判断没有覆盖 bootstrap 阶段节点。"
    certainty: "reported"
    evidenceRefs:
      - "source-6"
signals:
  - type: "behavior"
    value: "存在 bootstrap 阶段节点时，业务集群后置校验未创建或被直接跳过"
detection:
  steps:
    - action: "检查节点阶段分布、后置校验判断输入和对应 Command/事件是否生成。"
      expected: "故障成立时 bootstrap 节点存在，而判断条件没有将其纳入需执行后置校验的集合。"
      evidence: "BKENode 状态、控制器日志、Command 和事件"
remediation:
  fixes:
    - "修改后置校验条件，使 bootstrap 阶段节点按设计参与判断；参考 Issue #61 / PR #282。"
  riskNotes:
    - "需明确失败、跳过和仍在 bootstrap 的节点是否采用相同校验策略。"
verification:
  steps:
    - action: "构造包含 bootstrap 阶段节点的管理集群拉起业务集群场景。"
      expected: "后置校验按设计执行或给出明确阻断状态，不会静默跳过。"
      evidence: "控制器日志、校验 Command 和集群状态"
provenance:
  sources:
    -
      id: "source-6"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 6
      excerptFields:
        问题: "bootstrap 阶段节点存在时后置校验被跳过"
        根因: "判断条件遗漏 bootstrap 阶段"
        处置: "Issue #61 / PR #282"
retrieval:
  keywords:
    - "bootstrap"
    - "后置校验"
    - "post-check"
---

# FM-DEPLOY-027-POSTCHECK-SKIPS-BOOTSTRAP-NODES：后置校验遗漏 bootstrap 阶段节点

## 机制说明

管理集群拉起业务集群时，存在 bootstrap 阶段节点会使后置校验被错误跳过。

- 是否执行后置校验的判断没有覆盖 bootstrap 阶段节点。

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

- 相比2512版本问题记录.csv 物理行 6
