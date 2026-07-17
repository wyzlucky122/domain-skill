---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-029-PREPOST-OPERATIONS-LACK-RBAC"
  title: "业务集群前后置操作因 RBAC 不足无法执行"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "security"
  confidence:
    level: "likely"
    basis: "版本问题记录给出症状和根因摘要，仍需结合关联 Issue、PR 与目标版本代码审核"
scope:
  lifecycle:
    - "workload-cluster-install"
  components:
    - "cluster-api-provider-bke"
    - "RBAC"
    - "pre-post-operation"
summary: "管理集群部署业务集群时，业务集群中的前置或后置操作因缺少所需权限而执行失败。"
symptoms:
  -
    statement: "业务集群前后置操作因权限不足无法执行"
    evidenceRefs:
      - "source-8"
causes:
  -
    statement: "安装前没有建立操作所需的 ClusterRoleBinding 或等价授权。"
    certainty: "reported"
    evidenceRefs:
      - "source-8"
signals:
  - type: "log"
    value: "前置或后置操作访问业务集群 API 时返回 Forbidden 或权限不足"
detection:
  steps:
    - action: "确定操作使用的 ServiceAccount/身份，并执行等价 can-i 检查，核对 ClusterRole 与 Binding。"
      expected: "故障成立时所需资源或动词未被授权，操作日志与 API 审计同时显示拒绝。"
      evidence: "操作日志、kubectl auth can-i、RBAC YAML 和 API 审计"
remediation:
  fixes:
    - "在执行前建立操作所需的最小权限 ClusterRoleBinding 或等价授权；参考 PR #279。"
  riskNotes:
    - "不得为了绕过问题直接授予 cluster-admin；权限需限定主体、资源和动词。"
verification:
  steps:
    - action: "使用实际操作身份重新执行前置和后置动作，并验证越权请求。"
      expected: "目标操作成功，未授权资源仍被拒绝，权限范围符合最小权限设计。"
      evidence: "操作结果、can-i 矩阵和 API 审计"
provenance:
  sources:
    -
      id: "source-8"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 8
      excerptFields:
        问题: "业务集群前后置操作因权限不足无法执行"
        根因: "缺少所需集群级授权"
        处置: "PR #279；关联 Issue 需进一步核对"
retrieval:
  keywords:
    - "RBAC"
    - "ClusterRoleBinding"
    - "前置操作"
    - "后置操作"
---

# FM-DEPLOY-029-PREPOST-OPERATIONS-LACK-RBAC：业务集群前后置操作因 RBAC 不足无法执行

## 机制说明

管理集群部署业务集群时，业务集群中的前置或后置操作因缺少所需权限而执行失败。

- 安装前没有建立操作所需的 ClusterRoleBinding 或等价授权。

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

- 相比2512版本问题记录.csv 物理行 8
