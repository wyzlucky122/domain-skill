---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-026-BKENODE-PATCH-CONFLICT"
  title: "多次 patch BKENode 状态发生资源版本冲突"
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
    - "scale-out"
  components:
    - "cluster-api-provider-bke"
    - "BKENode"
summary: "安装或扩容中对同一 BKENode 连续执行多次 patch，可能因资源版本变化产生冲突并导致部署失败。"
symptoms:
  -
    statement: "拉起集群或扩容时多次 patch BKENode，需要合并避免冲突"
    evidenceRefs:
      - "source-4"
causes:
  -
    statement: "多个状态修改没有合并到一次 patch 操作。"
    certainty: "reported"
    evidenceRefs:
      - "source-4"
signals:
  - type: "log"
    value: "更新 BKENode 时出现 object has been modified 或资源版本冲突"
detection:
  steps:
    - action: "关联同一 BKENode 的并发调谐日志、resourceVersion 和 patch 调用次数。"
      expected: "故障成立时一次业务转换被拆成多个 patch，后续 patch 使用过期资源版本。"
      evidence: "控制器日志、API 审计和 BKENode resourceVersion"
remediation:
  fixes:
    - "将同一阶段的多处 BKENode 修改合并为一次 patch，或在冲突后基于最新对象安全重算。"
  riskNotes:
    - "重试 patch 时不得覆盖其他调谐器已经写入的状态字段。"
verification:
  steps:
    - action: "并发执行安装和扩容状态更新并注入资源版本变化。"
      expected: "BKENode 最终状态完整，无未处理冲突，调谐不会因 patch 失败中断。"
      evidence: "控制器日志、API 响应和最终资源状态"
provenance:
  sources:
    -
      id: "source-4"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 4
      excerptFields:
        问题: "拉起集群或扩容时多次 patch BKENode，需要合并避免冲突"
        根因: "多次 patch 存在冲突窗口"
        处置: "PR #284 将多处修改封装合并"
retrieval:
  keywords:
    - "BKENode"
    - "patch conflict"
    - "resourceVersion"
---

# FM-DEPLOY-026-BKENODE-PATCH-CONFLICT：多次 patch BKENode 状态发生资源版本冲突

## 机制说明

安装或扩容中对同一 BKENode 连续执行多次 patch，可能因资源版本变化产生冲突并导致部署失败。

- 多个状态修改没有合并到一次 patch 操作。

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

- 相比2512版本问题记录.csv 物理行 4
