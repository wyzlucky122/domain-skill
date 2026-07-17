---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-031-SELF-MANAGEMENT-STATECODE-RACE"
  title: "管理集群纳管自身时 stateCode 更新竞争"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "reliability"
  confidence:
    level: "likely"
    basis: "版本问题记录给出症状和根因摘要，仍需结合关联 Issue、PR 与目标版本代码审核"
scope:
  lifecycle:
    - "management-plane-install"
  components:
    - "cluster-api-provider-bke"
    - "BKENode"
    - "bkeagent"
summary: "引导节点安装 3 master 管理集群并纳管自身时，stateCode 尚未更新就开始 ping，部分节点被跳过，后续 BKENode 与 BKEMachine 无法绑定。"
symptoms:
  -
    statement: "3m 管理集群纳管自身概率失败，后续扩缩容和升级阻塞"
    evidenceRefs:
      - "source-20"
causes:
  -
    statement: "推送 bkeagent 后没有等待 stateCode=1 可见就继续执行 ping。"
    certainty: "reported"
    evidenceRefs:
      - "source-20"
signals:
  - type: "status"
    value: "纳管自身期间部分节点 stateCode 尚未变为 1 就进入 ping，随后 BKENode 与 BKEMachine 未绑定"
detection:
  steps:
    - action: "按节点关联 agent 推送完成、stateCode 更新、ping 与资源绑定的事件时间线。"
      expected: "故障成立时 ping 早于 stateCode=1 可见，相关节点被跳过且绑定未完成。"
      evidence: "控制器日志、BKENode/BKEMachine 状态和事件"
remediation:
  fixes:
    - "在进入 ping 前等待目标节点 stateCode 达到可用状态，并为超时建立明确失败终态；参考 Issue #178 / PR #296。"
  riskNotes:
    - "等待条件必须按目标节点集合判断，不能使用无上限轮询。"
verification:
  steps:
    - action: "连续多轮安装 3 master 管理集群并纳管自身。"
      expected: "所有节点先达到预期 stateCode，再完成 ping 和资源绑定，后续扩缩容与升级可执行。"
      evidence: "事件时间线、资源绑定和生命周期操作结果"
provenance:
  sources:
    -
      id: "source-20"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 20
      excerptFields:
        问题: "3m 管理集群纳管自身概率失败，后续扩缩容和升级阻塞"
        根因: "stateCode=1 更新未等待，ping 跳过节点"
        处置: "Issue #178 / PR #296"
retrieval:
  keywords:
    - "stateCode"
    - "纳管自身"
    - "bkeagent"
    - "BKEMachine"
---

# FM-DEPLOY-031-SELF-MANAGEMENT-STATECODE-RACE：管理集群纳管自身时 stateCode 更新竞争

## 机制说明

引导节点安装 3 master 管理集群并纳管自身时，stateCode 尚未更新就开始 ping，部分节点被跳过，后续 BKENode 与 BKEMachine 无法绑定。

- 推送 bkeagent 后没有等待 stateCode=1 可见就继续执行 ping。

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

- 相比2512版本问题记录.csv 物理行 20
