---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-044-SCALEOUT-REPLICAS-NOT-RESTORED
  title: 缩容后再次扩容未恢复 MachineDeployment replicas
  status: draft
classification:
  domain: install-deploy
  category: reliability
  confidence:
    level: possible
    basis: 事故记录只确认 replicas 值异常，NodeFlag 残留根因仍属推测
scope:
  lifecycle: [scale-in, scale-out]
  components: [cluster-api-provider-bke, MachineDeployment]
  versions: [rc.3]
summary: 集群缩容后再次扩容时，MachineDeployment replicas 仍保持缩容后的数量，新增 Machine 没有创建，扩容超时。
symptoms:
  - statement: 删除一个 worker 后再次扩容，页面超时且没有新增 Command 或 Machine；手动增加 replicas 后扩容成功。
    evidenceRefs: [source-1]
causes:
  - statement: 可能是被删除节点的 NodeEnvFlag 或 NodeAgentReadyFlag 未清理，使 nodesCount 计算为 0。
    certainty: suspected
    evidenceRefs: [source-1]
signals:
  - type: "status"
    value: "缩容后再次扩容时 MachineDeployment replicas 未增加，且没有新增 Machine 或 Command"
detection:
  steps:
    - action: "对比扩容期望节点数、MachineDeployment replicas、Machine 数量及被删除节点的 NodeEnvFlag/NodeAgentReadyFlag。"
      expected: "故障成立时扩容请求存在但 nodesCount 被计算为 0 或 replicas 保持缩容值。"
      evidence: "扩容请求、MachineDeployment、Machine、节点标志和控制器日志"
remediation:
  workarounds:
    - "原材料记录手动把 replicas 从 6 调为 7 后扩容成功；该动作仅能在确认期望拓扑和资源归属后作为受控恢复。"
  riskNotes:
    - "根因尚未完全定位，应优先确认删除节点标志是否清理，不能把手工改 replicas 固化为通用修复。"
verification:
  steps:
    - action: "执行缩容一个 worker 后再次扩容一个 worker 的完整生命周期测试。"
      expected: "控制器自动恢复正确 replicas，创建新 Machine/Command，扩容无需手工修改资源。"
      evidence: "replicas、Machine、Command 和节点 Ready 状态"
provenance:
  sources:
    - id: source-1
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/网上问题.csv
      locator:
        row: 11
      excerptFields:
        问题: 缩容后再次扩容失败，MachineDeployment replicas 未恢复
        观察: 手动把 replicas 从 6 改为 7 后扩容成功
        根因状态: 未完全定位
retrieval:
  keywords: [MachineDeployment, replicas, 缩容后扩容, nodesCount, NodeEnvFlag]
---

# FM-DEPLOY-044：缩容后再次扩容未恢复 replicas

## 机制说明

已确认的事实是期望副本数没有随扩容恢复；Flag 残留只是候选根因，不能作为已确认结论。

## 审核问题

- 需要通过目标版本代码确认 replicas 的计算和写入路径。
- 需要验证缩容后各 NodeFlag 的清理行为。
- 在根因确认前保持 draft。
