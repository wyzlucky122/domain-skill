---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-006-BKEAGENT-NETWORK-STARTUP
  title: 节点重启时 bkeagent 早于网络就绪导致后续扩容失败
  status: draft
classification:
  domain: install-deploy
  category: reliability
  confidence:
    level: likely
    basis: 事故记录提供了症状和根因描述，但尚未完成代码与版本交叉审核
scope:
  lifecycle:
  - scale-out
  - operations
  components:
  - bkeagent
  - NetworkManager
  - cluster-api-provider-bke
  repositories:
  - cluster-api-provider-bke
  versions:
  - v26.03
  deploymentModes:
  - high-availability
  - multi-node
  environments:
    networking:
    - NetworkManager
    topologies:
    - 3 master + 12 worker
summary: 节点重启时 NetworkManager 晚于 bkeagent 启动，短暂网络不可用使 bkeagent 工作负载异常；后续扩容对已纳管节点做连通性检查时卡在 pushagent 阶段。
symptoms:
- statement: 已有 3m+12w 集群扩容新节点失败，流程卡在 pushagent 阶段，已纳管节点 bkeagent 不可达。
  evidenceRefs:
  - source-1
causes:
- statement: 节点重启期间 NetworkManager 启动慢于 bkeagent，短暂网络不可用导致 bkeagent 启动异常。
  certainty: reported
  evidenceRefs:
  - source-1
effects:
- statement: 新节点扩容被既有节点的 bkeagent 异常阻断。
  evidenceRefs:
  - source-1
signals:
- type: status
  value: bkeagent 不可达且 pushagent 阶段卡住
  description: 结合节点重启后的 NetworkManager/bkeagent 启动时间判断
detection:
  steps:
  - action: 检查扩容任务停留阶段和失败节点。
    expected: 确认卡在 pushagent，且异常来自已纳管节点。
    evidence: 任务状态与控制器日志
  - action: 对比节点重启后 NetworkManager 与 bkeagent 的启动时间和状态。
    expected: 故障节点网络晚于 bkeagent 就绪，bkeagent 未恢复。
    evidence: systemd journal 与网络状态
remediation:
  workarounds:
  - 先恢复异常节点网络和 bkeagent，再重试扩容。
  fixes:
  - 增加操作前 bkeagent 健康检查；审核 bkeagent 对网络就绪的 systemd 依赖和自动恢复机制。
  riskNotes:
  - 扩容新节点时不应无条件重做全部已纳管节点操作，但必须明确异常存量节点是否允许继续。
verification:
  steps:
  - action: 控制 NetworkManager 延迟启动并重启节点。
    expected: bkeagent 在网络恢复后自动就绪，或前置检查明确阻断。
    evidence: systemd 状态、agent 日志
  - action: 节点恢复后执行扩容。
    expected: 扩容不再卡在 pushagent。
    evidence: 任务状态与新增节点 Ready 状态
  regressionAreas:
  - 节点重启
  - 扩容前置检查
  - 升级前置检查
provenance:
  sources:
  - id: source-1
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/网上问题.csv
    locator:
      row: 5
    digest: sha256:14cc71d705aaadbbf99dfa124bb9ba1737b367a193cf502cdb3d682ffa03fd69
    excerptFields:
      版本: v26.03
      问题: 3m+12w 集群扩容新节点失败
      根因: NetworkManager 晚于 bkeagent 启动，导致 bkeagent 异常
      改进措施: 增加已纳管节点 bkeagent 可达性前置检查
retrieval:
  keywords:
  - bkeagent
  - NetworkManager
  - pushagent
  - 扩容失败
  - 节点重启
  - 不可达
---

# FM-DEPLOY-006-BKEAGENT-NETWORK-STARTUP：节点重启时 bkeagent 早于网络就绪导致后续扩容失败

## 机制说明

节点重启时 NetworkManager 晚于 bkeagent 启动，短暂网络不可用使 bkeagent 工作负载异常；后续扩容对已纳管节点做连通性检查时卡在 pushagent 阶段。

来源当前给出的根因机制：

- 节点重启期间 NetworkManager 启动慢于 bkeagent，短暂网络不可用导致 bkeagent 启动异常。（reported）

## 适用与排除分析

- 生命周期：scale-out、operations
- 组件：bkeagent、NetworkManager、cluster-api-provider-bke
- 部署模式：high-availability、multi-node
- 版本：v26.03
- 范围字段来自事故记录和 Issue 的首轮整理；目标任务必须继续核对版本、组件和现场证据。
- 仅有相似关键词、但触发条件或证据不成立时，不得确认命中本 Failure Mode。

## 正反例

- 正例：出现“已有 3m+12w 集群扩容新节点失败，流程卡在 pushagent 阶段，已纳管节点 bkeagent 不可达。”，且根因相关的配置、日志、代码或状态证据同时成立。
- 反例：症状相似，但由其他组件、环境依赖或用户配置导致，且本条根因证据不成立。

## 审核问题

- 当前推断的生命周期、组件和版本边界是否准确？
- reported 根因是否已经由目标版本代码或修复 PR 证实？
- detection 与 verification 中的模型建议步骤是否可执行、是否缺少前置条件？
- 扩容新节点时不应无条件重做全部已纳管节点操作，但必须明确异常存量节点是否允许继续。
- 审核通过前保持 draft，只能用于候选召回。

## 来源说明

- 网上问题.csv：行 5，用于支持症状、根因或范围判断。

结构化字段保存可检索事实和证据引用；正文只解释机制、边界和待审核问题。


