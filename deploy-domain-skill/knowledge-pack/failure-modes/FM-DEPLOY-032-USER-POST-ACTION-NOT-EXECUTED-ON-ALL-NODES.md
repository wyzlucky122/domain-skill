---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-032-USER-POST-ACTION-NOT-EXECUTED-ON-ALL-NODES"
  title: "用户后置操作未在全部管理节点执行"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "functional"
  confidence:
    level: "possible"
    basis: "版本问题记录给出症状和根因摘要，仍需结合关联 Issue、PR 与目标版本代码审核"
scope:
  lifecycle:
    - "management-plane-install"
  components:
    - "cluster-api-provider-bke"
    - "post-operation"
summary: "引导集群安装 3 master 管理集群时，用户自定义后置操作可能遗漏部分管理节点。"
symptoms:
  -
    statement: "用户自定义后置操作存在节点未执行"
    evidenceRefs:
      - "source-21"
causes:
  -
    statement: "事故表未记录完整根因，需结合 Issue #176、PR #291 和关联 Wiki 审核。"
    certainty: "suspected"
    evidenceRefs:
      - "source-21"
signals:
  - type: "status"
    value: "用户后置操作的节点执行记录少于目标管理节点集合"
detection:
  steps:
    - action: "从集群拓扑计算目标节点集合，并逐节点核对 Command、执行日志与完成状态。"
      expected: "故障成立时至少一个应执行节点没有对应命令或完成记录。"
      evidence: "BKENode 列表、Command、节点日志和操作结果"
remediation:
  fixes:
    - "结合 Issue #176 / PR #291 审核目标节点枚举和命令下发修复。"
  riskNotes:
    - "本地原材料未包含完整根因；重试前必须判断后置操作是否幂等，避免在已成功节点重复执行。"
verification:
  steps:
    - action: "在 3 master 管理集群上配置可观测且幂等的后置操作。"
      expected: "每个目标节点恰好执行一次并成功，聚合状态与逐节点结果一致。"
      evidence: "逐节点标记、Command 和聚合状态"
provenance:
  sources:
    -
      id: "source-21"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 21
      excerptFields:
        问题: "用户自定义后置操作存在节点未执行"
        根因: "根因见外部 Wiki，当前本地资料不完整"
        处置: "Issue #176 / PR #291"
retrieval:
  keywords:
    - "后置操作"
    - "3master"
    - "节点遗漏"
---

# FM-DEPLOY-032-USER-POST-ACTION-NOT-EXECUTED-ON-ALL-NODES：用户后置操作未在全部管理节点执行

## 机制说明

引导集群安装 3 master 管理集群时，用户自定义后置操作可能遗漏部分管理节点。

- 事故表未记录完整根因，需结合 Issue #176、PR #291 和关联 Wiki 审核。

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

- 相比2512版本问题记录.csv 物理行 21
