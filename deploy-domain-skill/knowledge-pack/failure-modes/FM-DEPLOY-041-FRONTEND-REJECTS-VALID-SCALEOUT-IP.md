---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-041-FRONTEND-REJECTS-VALID-SCALEOUT-IP"
  title: "前端将有效扩容节点 IP 误判为引导节点"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "functional"
  confidence:
    level: "likely"
    basis: "事故记录给出症状与原因摘要，仍需结合目标版本代码审核"
scope:
  lifecycle:
    - "scale-out"
  components:
    - "installer-website"
summary: "扩容页面输入新节点 IP 时，前端错误提示“引导节点不能加入集群”，阻止提交有效扩容节点。"
symptoms:
  -
    statement: "输入节点 B 的 IP 时页面误报引导节点不能加入集群"
    evidenceRefs:
      - "source-53"
causes:
  -
    statement: "前端节点身份或 IP 比较逻辑存在错误。"
    certainty: "reported"
    evidenceRefs:
      - "source-53"
signals:
  - type: "behavior"
    value: "扩容页面把有效的新节点 IP 提示为“引导节点不能加入集群”并阻止提交"
detection:
  steps:
    - action: "对比页面输入、引导节点 IP、后端校验响应和前端用于节点身份比较的值。"
      expected: "故障成立时输入 IP 与引导节点不同且后端可接受，但前端比较逻辑仍返回冲突。"
      evidence: "浏览器请求、前端日志、后端响应和节点清单"
remediation:
  fixes:
    - "修正前端节点身份与 IP 比较逻辑，使用规范化后的精确地址和实际引导节点集合。"
  riskNotes:
    - "需保留真正禁止引导节点重复加入的校验，不能直接删除校验。"
verification:
  steps:
    - action: "覆盖不同网段、相似字符串 IP 和真实引导节点 IP 的扩容输入。"
      expected: "有效 IP 可提交，真实冲突仍被拒绝，后端收到的节点信息正确。"
      evidence: "页面结果、接口请求和扩容任务"
provenance:
  sources:
    -
      id: "source-53"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 53
      excerptFields:
        问题: "输入节点 B 的 IP 时页面误报引导节点不能加入集群"
        根因: "前端 bug"
        处置: "已提单并修复"
retrieval:
  keywords:
    - "扩容"
    - "节点IP"
    - "前端校验"
    - "引导节点"
---

# FM-DEPLOY-041-FRONTEND-REJECTS-VALID-SCALEOUT-IP：前端将有效扩容节点 IP 误判为引导节点

## 机制说明

扩容页面输入新节点 IP 时，前端错误提示“引导节点不能加入集群”，阻止提交有效扩容节点。

## 适用与排除分析

当前范围来自事故记录；必须结合目标版本和现场证据审核。

## 正反例

- 正例：症状与结构化根因证据同时成立。
- 反例：只有相似报错而根因不同。

## 审核问题

- 根因与修复是否已由代码证实？
- 是否需要补充检测、修复与验证步骤？

## 来源说明

- 网上问题.csv 物理行 53
