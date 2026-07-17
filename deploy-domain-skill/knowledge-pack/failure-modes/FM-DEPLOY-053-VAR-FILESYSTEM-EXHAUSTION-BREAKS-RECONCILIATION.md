---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-053-VAR-FILESYSTEM-EXHAUSTION-BREAKS-RECONCILIATION
  title: 引导节点 var 挂载空间不足导致调谐与扩容异常
  status: draft
classification:
  domain: install-deploy
  category: environment
  confidence:
    level: possible
    basis: 现场记录给出直接环境条件和影响，但没有容量阈值、磁盘指标或失败日志
scope:
  lifecycle: [management-plane-install, scale-out, operations]
  components: [bke-controller-manager, bootstrap-node]
summary: 引导节点承载 /var 的磁盘过小或空间耗尽时，调谐器无法正常持久化运行数据，表现为功能异常和节点扩容失败。
symptoms:
  - statement: 调谐器功能异常，节点扩容失败
    evidenceRefs: [source-var-disk]
causes:
  - statement: 引导节点 /var 挂载磁盘容量不足。
    certainty: reported
    evidenceRefs: [source-var-disk]
signals:
  - type: "metric"
    value: "引导节点 /var 文件系统容量或 inode 接近耗尽，调谐器同时出现写入异常和扩容失败"
detection:
  steps:
    - action: "检查 /var 实际挂载点的容量、inode、目录占用和调谐器写入错误。"
      expected: "故障成立时空间或 inode 不满足运行需求，并与控制器异常时间一致。"
      evidence: "df、du、inode、容器日志和扩容事件"
remediation:
  fixes:
    - "按支持规格扩容 /var 挂载或清理由明确归属的可清理数据，并将容量与 inode 纳入安装预检和持续监控。"
  riskNotes:
    - "不得直接删除容器、数据库或集群状态目录；清理前必须确认数据归属和恢复方式。"
verification:
  steps:
    - action: "容量恢复后重新执行调谐与扩容，并持续观察 /var 水位。"
      expected: "调谐器无写入错误，扩容完成，空间在设计水位以上且不会快速再次耗尽。"
      evidence: "磁盘指标、控制器日志、扩容状态和趋势"
provenance:
  sources:
    - id: source-var-disk
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 9, section: 6.25号现场支撑问题记录}
retrieval:
  keywords: [/var, 磁盘空间, inode, 引导节点, 调谐器, 扩容失败]
---

# FM-DEPLOY-053：引导节点 var 挂载空间不足导致调谐与扩容异常

## 机制说明

引导节点的容器、日志和调谐状态通常共同消耗 `/var`。容量或 inode 耗尽会让多个组件同时出现写入失败，因此症状可能跨越控制器和扩容任务。

## 适用与排除分析

需要保存容量、inode、目录占用和组件写入错误。网络、认证或状态机错误导致的扩容失败不能仅凭“/var 较小”确认命中。

## 审核问题

- 各版本最低容量、inode 和预留水位是多少？
- 预检和持续监控是否覆盖实际挂载点？
