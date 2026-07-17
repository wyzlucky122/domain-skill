---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-EXAMPLE-TEMPLATE
  title: 待填写故障标题
  status: draft
classification:
  domain: install-deploy
  category: unknown
  confidence:
    level: unknown
    basis: 尚未审核
scope:
  lifecycle:
    - workload-cluster-install
  components:
    - 待填写组件
summary: 待填写故障摘要
symptoms:
  - statement: 待填写可观察症状
    evidenceRefs:
      - source-1
causes:
  - statement: 待填写根因；未知时可删除整个 causes 字段
    certainty: unknown
    evidenceRefs:
      - source-1
signals:
  - type: log
    value: 待填写可检索信号
detection:
  steps:
    - action: 待填写检测操作
      expected: 待填写故障成立时的结果
      evidence: 待填写证据类型
remediation:
  fixes:
    - 待填写由来源或已审核机制支持的修复；没有可靠修复时删除 fixes
  riskNotes:
    - 未验证的临时操作不得作为标准修复，破坏性操作必须说明授权和影响
verification:
  steps:
    - action: 待填写验证操作
      expected: 待填写成功结果
      evidence: 待填写证据类型
provenance:
  sources:
    - id: source-1
      type: other
      path: 待填写来源路径
      locator:
        recordKey: 待填写来源记录标识
      excerptFields:
        description: 待填写原始内容
retrieval:
  keywords:
    - 待填写关键词
---

# FM-EXAMPLE-TEMPLATE：待填写故障标题

## 机制说明

解释组件交互、状态变化和故障为何发生，不机械重复 Frontmatter。

## 适用与排除分析

解释范围判断依据、容易误判的相似场景，以及哪些证据能排除本故障。

## 正反例

保存能帮助人和模型正确判断的具体案例。

## 审核问题

记录仍需确认的根因、版本边界、检测方法、修复和验证问题。检查 signals、detection、remediation 和 verification 是否与原始证据一致；无法支持的内容应显式保留为风险或待审核项，不得伪造确定性。

## 来源说明

补充来源之间的关系、冲突或历史背景，不重复抄写路径和摘要字段。
