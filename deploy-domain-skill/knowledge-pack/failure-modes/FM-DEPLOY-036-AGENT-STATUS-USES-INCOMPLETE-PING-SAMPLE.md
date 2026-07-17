---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-036-AGENT-STATUS-USES-INCOMPLETE-PING-SAMPLE"
  title: "扩容后的 AGENT STATUS 使用不完整样本计算"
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
    - "BKECluster"
    - "bkeagent"
summary: "扩容只 ping 新增节点，但 AGENT STATUS 分母使用集群全部节点，产生 1/5 等误导性状态。"
symptoms:
  -
    statement: "扩容后 AGENT STATUS 显示 1/5 等异常数据"
    evidenceRefs:
      - "source-26"
causes:
  -
    statement: "状态分子来自本次 ping 结果，分母来自全量节点，两者统计范围不一致。"
    certainty: "reported"
    evidenceRefs:
      - "source-26"
signals:
  - type: "status"
    value: "扩容只 ping 新节点，但 AGENT STATUS 显示 1/5 等分子分母范围不一致的数据"
detection:
  steps:
    - action: "核对本次 ping 目标集合、成功结果集合、集群全量节点数和状态计算输入。"
      expected: "故障成立时分子来自本次新增节点，分母却来自全量节点。"
      evidence: "Command、ping 结果、BKENode 列表和状态字段"
remediation:
  fixes:
    - "让状态分子和分母使用同一节点集合，或通过独立定时健康检查维护全量 agent 状态。"
  riskNotes:
    - "状态语义需明确区分“本次操作结果”和“全量集群健康”。"
verification:
  steps:
    - action: "在多节点集群中分别执行单节点和多节点扩容。"
      expected: "AGENT STATUS 的集合定义一致，逐节点结果可追溯且不会显示误导比例。"
      evidence: "状态字段、Command 和节点健康结果"
provenance:
  sources:
    -
      id: "source-26"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 26
      excerptFields:
        问题: "扩容后 AGENT STATUS 显示 1/5 等异常数据"
        根因: "分子是新增节点 ping 结果，分母是全部节点"
        处置: "考虑独立定时健康检查"
retrieval:
  keywords:
    - "AGENT STATUS"
    - "ping"
    - "状态统计"
    - "1/5"
---

# FM-DEPLOY-036-AGENT-STATUS-USES-INCOMPLETE-PING-SAMPLE：扩容后的 AGENT STATUS 使用不完整样本计算

## 机制说明

扩容只 ping 新增节点，但 AGENT STATUS 分母使用集群全部节点，产生 1/5 等误导性状态。

- 状态分子来自本次 ping 结果，分母来自全量节点，两者统计范围不一致。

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

- 相比2512版本问题记录.csv 物理行 26
