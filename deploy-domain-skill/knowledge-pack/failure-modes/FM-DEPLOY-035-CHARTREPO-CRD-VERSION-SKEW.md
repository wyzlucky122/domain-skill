---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-035-CHARTREPO-CRD-VERSION-SKEW"
  title: "模板包含 CRD 不支持的 chartRepo 字段"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "compatibility"
  confidence:
    level: "likely"
    basis: "版本问题记录给出症状和根因摘要，仍需结合关联 Issue、PR 与目标版本代码审核"
scope:
  lifecycle:
    - "artifact-preparation"
    - "workload-cluster-install"
  components:
    - "bkecommon"
    - "bkeadm"
    - "cluster-api-provider-bke"
summary: "bke init 生成的 BKECluster 模板包含 chartRepo，但目标 CRD 没有该字段，kubectl apply 因 unknown field 失败。"
symptoms:
  -
    statement: "kubectl apply 报 unknown field spec.clusterConfig.cluster.chartRepo"
    evidenceRefs:
      - "source-25"
causes:
  -
    statement: "不同分支或组件版本的模板与 CRD 交付范围不一致。"
    certainty: "reported"
    evidenceRefs:
      - "source-25"
signals:
  - type: "log"
    value: "kubectl apply 返回 unknown field spec.clusterConfig.cluster.chartRepo"
detection:
  steps:
    - action: "对比 bke init 生成模板字段、集群已安装 CRD OpenAPI schema 和各组件版本来源。"
      expected: "故障成立时模板包含 chartRepo，而目标 CRD 不声明该字段。"
      evidence: "生成 YAML、CRD schema、组件版本和 apply 输出"
remediation:
  fixes:
    - "统一模板、CRD 与 bkecommon 的交付版本；原材料记录的处置包括回退未交付 chartRepo 代码。"
  riskNotes:
    - "不要使用关闭字段校验作为长期修复，否则可能静默丢失配置。"
verification:
  steps:
    - action: "使用发行包生成 BKECluster 并在全新环境应用。"
      expected: "所有模板字段均被 CRD 接受，chartRepo 行为与版本说明一致。"
      evidence: "kubectl apply、CRD schema 和生成配置"
provenance:
  sources:
    -
      id: "source-25"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 25
      excerptFields:
        问题: "kubectl apply 报 unknown field spec.clusterConfig.cluster.chartRepo"
        根因: "模板包含未交付字段而 CRD 不支持"
        处置: "回退 chartRepo 代码并统一 bkecommon 版本"
retrieval:
  keywords:
    - "chartRepo"
    - "unknown field"
    - "CRD"
    - "版本偏差"
---

# FM-DEPLOY-035-CHARTREPO-CRD-VERSION-SKEW：模板包含 CRD 不支持的 chartRepo 字段

## 机制说明

bke init 生成的 BKECluster 模板包含 chartRepo，但目标 CRD 没有该字段，kubectl apply 因 unknown field 失败。

- 不同分支或组件版本的模板与 CRD 交付范围不一致。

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

- 相比2512版本问题记录.csv 物理行 25
