---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-034-SCALE-IN-DELETES-WRONG-NODE"
  title: "缩容时 NotReady 节点与目标节点发生删除竞争"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "reliability"
  confidence:
    level: "likely"
    basis: "版本问题记录给出症状和根因摘要，仍需结合关联 Issue、PR 与目标版本代码审核"
scope:
  lifecycle:
    - "scale-in"
  components:
    - "cluster-api-provider-bke"
    - "MachineDeployment"
    - "Machine"
summary: "管理集群存在 NotReady worker 时缩容另一个目标 worker，目标节点和异常节点可能同时被缩容。"
symptoms:
  -
    statement: "缩容目标 worker 时 NotReady 节点也被缩容"
    evidenceRefs:
      - "source-24"
causes:
  -
    statement: "MachineDeployment 对显式删除优先级和 NotReady 删除优先级处理相同，产生删除竞争。"
    certainty: "reported"
    evidenceRefs:
      - "source-24"
signals:
  - type: "status"
    value: "缩容指定 worker 时，另一个 NotReady worker 也进入删除流程"
detection:
  steps:
    - action: "在缩容前保存目标节点、MachineDeployment replicas、Machine 删除标记与 NotReady 节点状态，并跟踪删除决策。"
      expected: "故障成立时显式目标和 NotReady 节点获得相同删除优先级并同时被选择。"
      evidence: "缩容请求、Machine 状态、控制器日志和事件"
remediation:
  fixes:
    - "区分用户显式缩容目标与自动 NotReady 处理的删除优先级；参考 Issue #199 / PR #308。"
  riskNotes:
    - "修复必须覆盖并发状态变化，防止保留错误节点或超出期望缩容数量。"
verification:
  steps:
    - action: "在存在 NotReady worker 时显式缩容另一个健康 worker。"
      expected: "仅目标 worker 被缩容，NotReady 节点按独立策略处理，replicas 与实际节点一致。"
      evidence: "Machine 删除记录、节点列表和 replicas"
provenance:
  sources:
    -
      id: "source-24"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 24
      excerptFields:
        问题: "缩容目标 worker 时 NotReady 节点也被缩容"
        根因: "删除优先级竞争"
        处置: "Issue #199 / PR #308"
retrieval:
  keywords:
    - "缩容"
    - "NotReady"
    - "MachineDeployment"
    - "删除竞争"
---

# FM-DEPLOY-034-SCALE-IN-DELETES-WRONG-NODE：缩容时 NotReady 节点与目标节点发生删除竞争

## 机制说明

管理集群存在 NotReady worker 时缩容另一个目标 worker，目标节点和异常节点可能同时被缩容。

- MachineDeployment 对显式删除优先级和 NotReady 删除优先级处理相同，产生删除竞争。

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

- 相比2512版本问题记录.csv 物理行 24
