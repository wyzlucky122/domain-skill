---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainKnowledge
metadata:
  id: KNOWLEDGE-DEPLOY-008
  title: 静态 Pod 固化参数与 extraArgs 的叠加行为
  status: draft
scope:
  lifecycle: [workload-cluster-install]
  components: [cluster-api-provider-bke, kube-apiserver, static-pod, extraArgs]
provenance:
  sources:
    - path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      sheet: 6.25号现场支撑问题记录
      row: 13
---

# KNOWLEDGE-DEPLOY-008：静态 Pod 固化参数与 extraArgs 的叠加行为

## 领域事实

- cluster-api-provider-bke 会生成一组固化的控制面启动参数。
- BKECluster 的 `extraArgs` 会追加到静态 Pod 命令末尾，而不是替换已有同名参数。
- 因此同一个参数可能在 kube-apiserver 等静态 Pod YAML 中出现两次；现场记录称其命令行解析以后出现的值为准，当前场景未观察到业务影响。

## 关系与约束

参数重复会使“声明值、渲染值和最终生效值”不同，也会增加不同组件或版本采用不同解析规则时的风险。设计和测试需要同时观察生成清单与进程实际参数。

## 使用方式

评审自定义参数时检查与默认参数的重名项；诊断时不要只看首次出现的值，应确认最终 argv 和组件对重复参数的解析行为。

## 已知边界

“后值生效”仅来自本次 kube-apiserver 现场观察，不能外推到所有二进制、布尔参数或列表参数。

