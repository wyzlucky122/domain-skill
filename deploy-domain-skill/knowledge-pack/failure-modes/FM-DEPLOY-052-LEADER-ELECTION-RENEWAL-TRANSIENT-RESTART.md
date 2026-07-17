---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-052-LEADER-ELECTION-RENEWAL-TRANSIENT-RESTART
  title: HA 部署期间续约锁访问异常导致控制面组件瞬时重启
  status: draft
classification:
  domain: install-deploy
  category: reliability
  confidence:
    level: possible
    basis: 现场记录给出日志方向和参数调整措施，但没有保留完整错误日志与参数值
scope:
  lifecycle: [workload-cluster-install]
  components: [kube-controller-manager, kube-scheduler, kube-apiserver]
  deploymentModes: [high-availability]
summary: HA 集群部署过程中，controller-manager 与 scheduler 访问 APIServer 续约锁异常，组件各发生一次重启；当前记录未观察到持续功能影响。
symptoms:
  - statement: HA 集群部署时 kube-controller-manager 和 kube-scheduler 各出现一次重启
    evidenceRefs: [source-leader-election]
causes:
  - statement: 组件访问 APIServer 获取或续约 leader-election 锁时异常，默认参数未覆盖现场时序。
    certainty: suspected
    evidenceRefs: [source-leader-election]
signals:
  - type: "log"
    value: "kube-controller-manager 或 kube-scheduler 访问 APIServer 获取/续约 leader-election 锁失败后重启"
detection:
  steps:
    - action: "保存组件退出前日志、Lease 事件、APIServer 可达性和当前选主参数。"
      expected: "故障成立时重启前存在获取或续约锁超时，且与 HA 部署早期时序一致。"
      evidence: "组件日志、Lease、Pod lastState 和 APIServer 指标"
remediation:
  fixes:
    - "根据目标环境验证并调整 leader-election 相关启动参数，同时排除 APIServer 网络与性能异常。"
  riskNotes:
    - "延长续约参数可能推迟真正故障时的主备切换，不能仅靠调参掩盖链路问题。"
verification:
  steps:
    - action: "连续部署 HA 集群并在受控范围注入短暂 APIServer 延迟。"
      expected: "组件不发生非预期重启，Lease 可持续续约，真实故障下仍能在规格时间内完成切换。"
      evidence: "重启计数、Lease 时间线和控制面可用性"
provenance:
  sources:
    - id: source-leader-election
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 5, section: 6.25号现场支撑问题记录}
      url: https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/395
retrieval:
  keywords: [leader-election, 续约锁, kube-controller-manager, kube-scheduler, HA, 重启]
---

# FM-DEPLOY-052：HA 部署期间续约锁访问异常导致控制面组件瞬时重启

## 机制说明

控制面组件依赖 APIServer 中的租约完成选主。部署早期链路波动或时序参数不合适时，续约失败可能触发进程退出并由 kubelet 重启。

## 适用与排除分析

必须结合组件退出前日志和 Lease 事件判断。仅 Pod 重启计数增加而没有续约锁证据时不能确认。

## 审核问题

- 现场实际的 lease-duration、renew-deadline 和 retry-period 是多少？
- 调参是否掩盖 APIServer 网络或性能问题？
