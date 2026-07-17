---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-038-RETRY-LIMIT-NOT-ENFORCED"
  title: "阶段失败达到重试上限后仍继续重试"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "reliability"
  confidence:
    level: "likely"
    basis: "版本问题记录给出症状和根因摘要，仍需结合关联 Issue、PR 与目标版本代码审核"
scope:
  lifecycle:
    - "workload-cluster-install"
  components:
    - "cluster-api-provider-bke"
    - "EnsureMasterInit"
summary: "EnsureMasterInit 等阶段达到配置重试上限后仍继续执行，延迟失败状态并使用户等待时间超出预期。"
symptoms:
  -
    statement: "EnsureMasterInit 失败 3 次达到上限后仍继续，累计 6 次才失败"
    evidenceRefs:
      - "source-31"
  -
    statement: "扩容失败固定尝试 10 次，等待时间过长"
    evidenceRefs:
      - "source-23"
causes:
  -
    statement: "重试上限没有在状态机或循环退出条件中正确生效。"
    certainty: "reported"
    evidenceRefs:
      - "source-31"
      - "source-23"
signals:
  - type: "status"
    value: "阶段失败次数超过配置上限后仍继续重试，最终失败时间明显延后"
detection:
  steps:
    - action: "记录配置的重试上限、每次失败时间、状态机计数和最终终态。"
      expected: "故障成立时达到上限后仍创建新尝试，或不同循环重复计算同一上限。"
      evidence: "控制器日志、状态字段、Command 和时间线"
remediation:
  fixes:
    - "在状态机和实际重试循环中统一执行上限，达到上限立即进入明确失败状态并保留最后错误。"
  riskNotes:
    - "缩短重试不能替代合理的退避；需区分瞬时故障和不可恢复错误。"
verification:
  steps:
    - action: "注入持续失败与短暂失败两类场景并统计尝试次数。"
      expected: "持续失败严格在上限终止，短暂失败可在上限内恢复，页面等待时间符合规格。"
      evidence: "尝试计数、时间线和最终状态"
provenance:
  sources:
    -
      id: "source-31"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 31
      excerptFields:
        问题: "EnsureMasterInit 失败 3 次达到上限后仍继续，累计 6 次才失败"
        根因: "重试上限未正确阻断"
    -
      id: "source-23"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 23
      excerptFields:
        问题: "扩容失败固定尝试 10 次，等待时间过长"
        根因: "失败重试策略缺少快速失败边界"
        处置: "减少等待并明确规格"
retrieval:
  keywords:
    - "重试上限"
    - "EnsureMasterInit"
    - "重复失败"
---

# FM-DEPLOY-038-RETRY-LIMIT-NOT-ENFORCED：阶段失败达到重试上限后仍继续重试

## 机制说明

EnsureMasterInit 等阶段达到配置重试上限后仍继续执行，延迟失败状态并使用户等待时间超出预期。

- 重试上限没有在状态机或循环退出条件中正确生效。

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

- 相比2512版本问题记录.csv 物理行 31
- 网上问题.csv 物理行 23
