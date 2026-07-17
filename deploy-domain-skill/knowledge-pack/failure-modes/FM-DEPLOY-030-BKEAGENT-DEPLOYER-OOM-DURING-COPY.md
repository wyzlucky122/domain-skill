---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-030-BKEAGENT-DEPLOYER-OOM-DURING-COPY"
  title: "bkeagent-deployer 执行复制时超过内存限制"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "reliability"
  confidence:
    level: "likely"
    basis: "版本问题记录给出症状和根因摘要，仍需结合关联 Issue、PR 与目标版本代码审核"
scope:
  lifecycle:
    - "upgrade"
  components:
    - "cluster-api-provider-bke"
    - "bkeagent-deployer"
summary: "bkeagent-deployer 在执行 cp 操作时超过 resource limit 并 OOMKilled，持续重启会阻断 bkeagent 升级。"
symptoms:
  -
    statement: "bkeagent-deployer 因 cp 内存超限重启并影响升级"
    evidenceRefs:
      - "source-18"
causes:
  -
    statement: "复制过程的内存峰值超过容器资源限制。"
    certainty: "reported"
    evidenceRefs:
      - "source-18"
signals:
  - type: "status"
    value: "bkeagent-deployer 在 cp 阶段被 OOMKilled，容器重启计数持续增加"
detection:
  steps:
    - action: "检查 Pod lastState、资源 limit、节点内存和 cp 阶段的内存峰值。"
      expected: "故障成立时退出原因为 OOMKilled，峰值达到容器限制并与复制操作时间一致。"
      evidence: "Pod status、资源指标、事件和 deployer 日志"
remediation:
  fixes:
    - "降低复制过程内存峰值或调整实现，并依据实测工作集设置合理资源限制；参考 PR #308。"
  riskNotes:
    - "只提高 limit 可能把压力转移到节点，必须同时评估大文件和并发复制。"
verification:
  steps:
    - action: "用最大受支持 agent 制品和并发场景执行升级。"
      expected: "deployer 不再 OOM，bkeagent 完成升级，节点无不可接受内存压力。"
      evidence: "内存指标、Pod 状态和 agent 版本"
provenance:
  sources:
    -
      id: "source-18"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 18
      excerptFields:
        问题: "bkeagent-deployer 因 cp 内存超限重启并影响升级"
        根因: "复制过程超过 resource.limit"
        处置: "PR #308"
retrieval:
  keywords:
    - "bkeagent-deployer"
    - "OOMKilled"
    - "resource limit"
    - "cp"
---

# FM-DEPLOY-030-BKEAGENT-DEPLOYER-OOM-DURING-COPY：bkeagent-deployer 执行复制时超过内存限制

## 机制说明

bkeagent-deployer 在执行 cp 操作时超过 resource limit 并 OOMKilled，持续重启会阻断 bkeagent 升级。

- 复制过程的内存峰值超过容器资源限制。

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

- 相比2512版本问题记录.csv 物理行 18
