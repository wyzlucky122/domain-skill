---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-054-STALE-MACHINE-RESOURCE-BLOCKS-SCALEOUT
  title: 残留 Machine 资源使同节点扩容流程被错误跳过
  status: draft
classification:
  domain: install-deploy
  category: reliability
  confidence:
    level: likely
    basis: 现场记录给出残留资源、跳过条件和可观察的扩容失败链路，但操作历史难以复现
scope:
  lifecycle: [scale-out]
  components: [MachineDeployment, Machine, BKEMachine, BKENode]
summary: 历史扩容留下 Machine 资源后，再次加入同一节点时控制器仅凭“Machine 已存在”跳过后续创建与初始化，导致扩容失败。
symptoms:
  - statement: 1 master 集群批量扩容时单个节点失败，相关 Machine 资源在本次操作前已经存在
    evidenceRefs: [source-stale-machine]
causes:
  - statement: 扩容幂等判断没有区分有效 Machine 与历史残留 Machine，存在即停止后续处理。
    certainty: reported
    evidenceRefs: [source-stale-machine]
signals:
  - type: "status"
    value: "新扩容节点对应的历史 Machine/BKEMachine 已存在，控制器跳过创建与初始化"
detection:
  steps:
    - action: "保存 MachineDeployment、Machine、BKEMachine、BKENode 的 ownerReferences、创建时间、节点身份和终态。"
      expected: "故障成立时现存资源属于历史操作或状态无效，却被“存在即完成”的判断接受。"
      evidence: "资源 YAML、事件、控制器日志和扩容请求"
remediation:
  fixes:
    - "幂等判断同时校验资源归属、generation、节点身份和有效状态，并为孤儿资源建立受控恢复或替换路径。"
  riskNotes:
    - "原表中的手工删除资源仅是现场规避；执行前必须确认 owner、终结器和对现有节点的影响。"
verification:
  steps:
    - action: "构造历史 Machine 残留后再次加入同一节点的扩容场景。"
      expected: "控制器能识别并恢复或明确拒绝孤儿资源，不会静默跳过，最终节点可正常加入。"
      evidence: "调谐日志、资源归属、Machine 生命周期和 Node Ready"
provenance:
  sources:
    - id: source-stale-machine
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 16, section: 6.25号现场支撑问题记录}
      excerptFields:
        现象: 扩容九个节点时一个节点失败
        根因: 历史 Machine 残留使新扩容跳过后续操作
retrieval:
  keywords: [Machine, MachineDeployment, BKEMachine, BKENode, 残留资源, 扩容失败, 幂等]
---

# FM-DEPLOY-054：残留 Machine 资源使同节点扩容流程被错误跳过

## 机制说明

资源“存在”不等于资源“属于当前期望且状态有效”。幂等判断若不核对 owner、generation、节点身份与终态，会把孤儿资源误当作已完成步骤。

## 适用与排除分析

应先保存 MachineDeployment、Machine、BKEMachine、BKENode 的 ownerReferences、状态和创建时间。不得把直接删除资源作为默认诊断动作。

## 审核问题

- 残留资源由哪次操作产生，是否缺少终结器或回滚清理？
- 控制器应恢复、替换还是明确拒绝孤儿资源？
