---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-047-ADDON-HEALTH-CHECK-MISMATCH
  title: 健康检查未按实际 Addon 选择导致集群状态误判
  status: draft
classification:
  domain: install-deploy
  category: functional
  confidence:
    level: likely
    basis: 多条现场记录同时覆盖误报 unhealthy 与漏报 Healthy 两个方向，并给出检查机制修正方向
scope:
  lifecycle: [addon-install, workload-cluster-install]
  components: [cluster-api-provider-bke, CoreDNS, kube-proxy, Calico, BKECluster]
summary: 集群健康检查硬编码检查未安装的 Addon，或跳过实际选择安装的 Addon，使集群在组件正常时不健康、或在网络组件失败时仍显示 Healthy。
symptoms:
  - statement: 未安装 CoreDNS 时集群健康检查不过
    evidenceRefs: [source-addon-design, source-addon-site]
  - statement: Calico Pod 未运行但 BKECluster 仍显示 Healthy
    evidenceRefs: [source-calico-health]
causes:
  - statement: 健康判断没有根据 BKECluster 中实际选择的 Addon 动态决定检查对象。
    certainty: reported
    evidenceRefs: [source-addon-design, source-calico-health]
signals:
  - type: "status"
    value: "未选择 CoreDNS 时集群被判不健康，或已选择 Calico 但 Pod 失败时集群仍显示 Healthy"
detection:
  steps:
    - action: "对比 BKECluster 声明的 Addon 集合、实际 Pod 状态和健康检查采用的组件清单。"
      expected: "故障成立时健康检查清单与声明集合不一致，产生假阴性或假阳性。"
      evidence: "BKECluster 配置、Pod 状态、健康条件和控制器日志"
remediation:
  fixes:
    - "从实际选择安装的 Addon 集合派生健康检查对象，并为未选择、安装中、失败和卸载状态定义语义。"
  riskNotes:
    - "自定义 CNI 场景不能继续硬编码 Calico 或 CoreDNS 检查。"
verification:
  steps:
    - action: "分别测试不安装 CoreDNS、安装 Calico 失败及自定义 CNI 三类场景。"
      expected: "健康状态只反映声明的 Addon，失败组件被正确报告，未选择组件不造成阻断。"
      evidence: "BKECluster condition、Pod 状态和事件"
provenance:
  sources:
    - id: source-addon-design
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 7, section: 工行2512版本问题合入记录}
      url: https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/398
    - id: source-addon-site
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 3, section: 6.25号现场支撑问题记录}
    - id: source-calico-health
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 14, section: 6.25号现场支撑问题记录}
      url: https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/399
retrieval:
  keywords: [Addon, 健康检查, CoreDNS, Calico, kube-proxy, Healthy, 误判]
---

# FM-DEPLOY-047：健康检查未按实际 Addon 选择导致集群状态误判

## 机制说明

健康状态必须从期望安装集合派生。固定检查清单会产生假阴性，固定跳过某组件则会产生假阳性。

## 适用与排除分析

先比对集群声明的 Addon 集合、实际 Pod 状态和健康检查代码路径。由密码错误导致镜像拉取失败属于触发组件失败的另一原因，本 FM 只描述状态为何仍被误判。

## 审核问题

- 自定义 CNI、CoreDNS、kube-proxy 的选择是否全部进入健康判断？
- Addon 未选择、安装中、失败和卸载后的状态语义是否有测试？
