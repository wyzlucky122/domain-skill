---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-051-FAILED-NODE-STATUS-REMAINS-INITIALIZING
  title: 扩容节点 push agent 失败后状态仍停留 Initialing
  status: draft
classification:
  domain: install-deploy
  category: operability
  confidence:
    level: possible
    basis: 现场记录确认状态与实际失败不一致，但尚未给出状态转换代码根因
scope:
  lifecycle: [scale-out]
  components: [BKENode, bkeagent, cluster-api-provider-bke]
summary: 扩容节点 push agent 失败并进入异常处理后，对应 BKENode 没有转换为 InitialFailed，仍显示 Initialing，造成故障状态不可见。
symptoms:
  - statement: 扩容存在失败节点，但 BKENode 状态为 Initialing 而非 InitialFailed
    evidenceRefs: [source-bn-status]
causes:
  - statement: "push agent 失败进入异常处理后，状态转换分支没有把 BKENode 从 Initialing 更新为 InitialFailed。"
    certainty: suspected
    evidenceRefs: [source-bn-status]
effects:
  - statement: 集群可能继续完成安装，但运维人员难以从聚合状态识别异常节点
    evidenceRefs: [source-bn-status]
signals:
  - type: "status"
    value: "push agent 已失败且详情包含异常信息，但 BKENode 聚合状态仍为 Initialing"
detection:
  steps:
    - action: "关联 push agent Command 终态、异常处理日志和 BKENode condition/state 的更新时间。"
      expected: "故障成立时命令已失败，但资源没有进入对应失败终态。"
      evidence: "Command、控制器日志、BKENode YAML 和事件"
remediation:
  fixes:
    - "补齐 push agent 异常分支的 BKENode 失败状态写入，并保留可诊断的失败原因。"
  riskNotes:
    - "Initialing 在有效重试窗口内可能是正常中间态，状态转换必须与重试策略一致。"
verification:
  steps:
    - action: "在扩容节点上注入可控的 push agent 失败并等待异常处理结束。"
      expected: "失败节点进入 InitialFailed 或设计规定的明确终态，其他节点安装不受影响。"
      evidence: "逐节点状态、Command、事件和集群聚合状态"
provenance:
  sources:
    - id: source-bn-status
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 4, section: 6.25号现场支撑问题记录}
      excerptFields:
        现象: push agent 失败节点的 BKENode 仍显示 Initialing
        边界: 异常处理使其不阻断其他节点安装
retrieval:
  keywords: [BKENode, Initialing, InitialFailed, push-agent, 扩容, 状态转换]
---

# FM-DEPLOY-051：扩容节点 push agent 失败后状态仍停留 Initialing

## 机制说明

节点执行失败与资源状态转换没有保持一致，导致运行结果已经终止而状态机仍表达“进行中”。

## 适用与排除分析

先从 BKENode 详情、事件和调谐日志确认 push agent 已经失败；任务仍在有效重试窗口内时，Initialing 可能是正常中间状态。

## 审核问题

- 哪个异常处理分支遗漏了终态写入？
- 聚合状态、节点状态和事件是否使用一致的失败语义？
