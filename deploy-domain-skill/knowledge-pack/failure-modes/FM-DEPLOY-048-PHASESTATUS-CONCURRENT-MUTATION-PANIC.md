---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-048-PHASESTATUS-CONCURRENT-MUTATION-PANIC
  title: phaseStatus 并发缩短与 DeepCopy 触发控制器越界崩溃
  status: draft
classification:
  domain: install-deploy
  category: reliability
  confidence:
    level: likely
    basis: 版本记录和现场记录给出一致的并发机制、触发阶段和修复方向
scope:
  lifecycle: [management-plane-install, workload-cluster-install, scale-out, scale-in, upgrade]
  components: [bke-controller-manager, BKECluster]
summary: 调谐主流程增删 BKECluster.status.phaseStatus 的同时，协程 DeepCopy 遍历同一切片；切片被缩短后可能发生 index out of range 并使控制器重启。
symptoms:
  - statement: bke-controller-manager 因 index out of range 概率重启
    evidenceRefs: [source-phase-pr, source-phase-site]
causes:
  - statement: 主流程与协程并发访问可变 phaseStatus，缺少统一锁或一致快照。
    certainty: reported
    evidenceRefs: [source-phase-pr, source-phase-site]
signals:
  - type: "log"
    value: "bke-controller-manager panic: index out of range，栈指向 phaseStatus DeepCopy/遍历"
detection:
  steps:
    - action: "保存 panic 栈并关联主流程删减 phaseStatus 与协程 DeepCopy 的并发时间，使用 race detector 复现。"
      expected: "故障成立时同一 phaseStatus 切片在无同步条件下被并发读写或缩短。"
      evidence: "panic 栈、控制器日志、代码路径和 race detector"
remediation:
  fixes:
    - "使用最新对象快照替代对共享可变对象的无保护 DeepCopy，并为 watch、refresh 和状态修改采用统一锁策略。"
  riskNotes:
    - "局部加锁若未覆盖全部读写路径仍可能保留竞态，应审计所有 phaseStatus 访问。"
verification:
  steps:
    - action: "在 EnsureCluster 高频 requeue 和 phaseStatus 频繁增删条件下执行压力测试。"
      expected: "控制器不再 panic，race detector 无告警，调谐在重启测试中保持状态一致。"
      evidence: "压力测试、panic 计数、race detector 和资源状态"
provenance:
  sources:
    - id: source-phase-pr
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 9, section: 工行2512版本问题合入记录}
      url: https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/410
    - id: source-phase-site
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 18, section: 6.25号现场支撑问题记录}
      url: https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/387
retrieval:
  keywords: [phaseStatus, DeepCopy, index out of range, bke-controller-manager, 并发, requeue]
---

# FM-DEPLOY-048：phaseStatus 并发缩短与 DeepCopy 触发控制器越界崩溃

## 机制说明

DeepCopy 不是并发同步手段；复制开始后源切片仍被缩短，遍历索引就可能失效。EnsureCluster 多次 requeue、phaseStatus 历史项较多时更易暴露。

## 适用与排除分析

需要 panic 栈或代码证据指向 phaseStatus 的并发访问。其他切片越界（例如 ping 列表原地删除）应匹配独立 FM。

## 审核问题

- watch、refresh、状态清理与读取是否使用同一同步策略？
- 是否通过 race detector 和高频 requeue 场景验证？
