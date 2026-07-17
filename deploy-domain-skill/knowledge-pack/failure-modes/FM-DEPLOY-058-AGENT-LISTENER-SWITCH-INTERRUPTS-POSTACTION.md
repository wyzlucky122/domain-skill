---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-058-AGENT-LISTENER-SWITCH-INTERRUPTS-POSTACTION
  title: bkeagent 过早切换监听使后置操作长期 Running
  status: draft
classification:
  domain: install-deploy
  category: reliability
  confidence:
    level: possible
    basis: 任务跟踪记录给出阻塞表现和初步时序根因，但工作项挂起且纳管流程仍待补充
scope:
  lifecycle: [management-plane-install]
  components: [bkeagent, post-action, cluster-api-provider-bke]
summary: 后置操作从引导集群下发到管理集群执行时，管理集群 bkeagent 在操作完成前切换监听上下文，使操作一直 Running 并进一步阻塞纳管。
symptoms:
  - statement: 管理集群后置处理操作一直处于 Running，未执行完成
    evidenceRefs: [source-listener-switch]
causes:
  - statement: bkeagent 在当前操作完成前切换到新的监听上下文，且引导与管理集群两个 phase 的先后顺序不可控。
    certainty: suspected
    evidenceRefs: [source-listener-switch]
signals:
  - type: "status"
    value: "后置操作长期 Running，bkeagent 在操作完成回报前已切换监听上下文"
detection:
  steps:
    - action: "关联后置 Command 下发、节点执行、完成回报、agent 监听切换和 phase 变更的时间线。"
      expected: "故障成立时监听切换早于在途操作排空，旧上下文不再接收完成结果。"
      evidence: "Command、agent 日志、phase 状态和操作结果"
remediation:
  fixes:
    - "在 phase/监听切换前等待在途命令完成或进入可恢复终态，并为切换建立同步屏障。"
  riskNotes:
    - "重试前必须判断后置操作是否幂等，避免对已执行节点重复产生副作用。"
verification:
  steps:
    - action: "在后置操作执行期间触发管理集群监听上下文切换。"
      expected: "操作先完成并回报，或被明确取消和恢复，不再无限 Running，纳管流程可继续。"
      evidence: "操作次数、Command 终态、agent 日志和纳管状态"
provenance:
  sources:
    - id: source-listener-switch
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 38, section: Sheet1}
retrieval:
  keywords: [bkeagent, 后置操作, post-action, Running, 监听切换, 纳管, phase顺序]
---

# FM-DEPLOY-058：bkeagent 过早切换监听使后置操作长期 Running

## 机制说明

执行通道切换与在途命令完成之间缺少同步屏障。新监听生效后，旧上下文中的操作失去完成回报，状态持续停留 Running。

## 适用与排除分析

需要用操作时间线确认监听切换早于命令完成。RBAC 不足、命令本身失败或部分节点漏执行属于其他机制。

## 审核问题

- phase 切换的完成条件和在途命令排空语义是什么？
- 重试是否会重复执行非幂等后置操作？
