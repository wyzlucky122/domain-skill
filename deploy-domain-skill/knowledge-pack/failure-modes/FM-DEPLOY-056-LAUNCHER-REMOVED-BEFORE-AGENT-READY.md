---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-056-LAUNCHER-REMOVED-BEFORE-AGENT-READY
  title: launcher 仅等待 Pod Running 就清理导致慢节点 agent 未完成替换
  status: draft
classification:
  domain: install-deploy
  category: reliability
  confidence:
    level: likely
    basis: 现网记录给出概率场景、直接原因、人工恢复和明确的等待条件改进方向
scope:
  lifecycle: [management-plane-install]
  components: [bkeagent-launcher, bkeagent, cluster-api-provider-bke]
  versions: [gh-25.12]
summary: 管理集群纳管自身时，个别节点加载配置较慢；清理逻辑只等待 launcher Pod Running 就删除 launcher，慢节点失去继续替换 bkeagent 的执行载体并导致纳管失败。
symptoms:
  - statement: 3 master 管理集群纳管自身时，单个 master 的 bkeagent 概率无法正常启动
    evidenceRefs: [source-launcher-cleanup]
  - statement: 管理集群状态显示纳管失败
    evidenceRefs: [source-launcher-cleanup]
causes:
  - statement: launcher 清理条件没有等待所有目标节点的 bkeagent 成功就绪。
    certainty: reported
    evidenceRefs: [source-launcher-cleanup]
signals:
  - type: "event"
    value: "launcher Pod 已 Running 并被删除，但慢节点 bkeagent 尚未成功启动，随后纳管失败"
detection:
  steps:
    - action: "按节点记录 launcher Running、配置加载、bkeagent Ready 和 launcher 删除的时间线。"
      expected: "故障成立时清理动作早于至少一个目标节点 bkeagent 就绪。"
      evidence: "Pod 事件、节点 agent 日志、控制器日志和删除时间"
remediation:
  fixes:
    - "把 launcher 清理条件从 Pod Running 改为所有目标节点 bkeagent 成功就绪，超时后进入明确失败状态。"
  riskNotes:
    - "必须处理部分节点失败和慢节点场景，不能无上限保留 launcher。"
verification:
  steps:
    - action: "延迟一个 master 节点加载配置并执行 3 master 管理集群纳管自身。"
      expected: "launcher 等待所有节点完成或明确失败后才清理，纳管不会因慢节点丢失执行载体。"
      evidence: "逐节点时间线、launcher 生命周期和集群状态"
provenance:
  sources:
    - id: source-launcher-cleanup
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 3, section: 现网问题记录表}
      excerptFields:
        现象: 一个 master 节点的 bkeagent 未能正常启动
        根因: 节点加载配置较慢时 launcher 已被删除
        改进: 等待各节点 bkeagent 成功启动后再清理 launcher
retrieval:
  keywords: [bkeagent-launcher, bkeagent, Pod-Running, 纳管自身, 配置加载慢, 清理竞态]
---

# FM-DEPLOY-056：launcher 仅等待 Pod Running 就清理导致慢节点 agent 未完成替换

## 机制说明

launcher Pod Running 只证明调度和容器启动，不代表所有节点端动作已经完成。使用代理状态作为清理条件会在慢节点上形成竞态。

## 适用与排除分析

需要确认 launcher 删除时间早于异常节点 bkeagent 就绪时间。身份不一致、网络不通或 stateCode 竞争导致的纳管失败应匹配其他 FM。

## 审核问题

- 完成条件是否覆盖所有目标节点并具有超时终态？
- 清理后失败节点是否有自动恢复路径？
