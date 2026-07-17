---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainKnowledge
metadata:
  id: KNOWLEDGE-DEPLOY-005
  title: 共部署节点上的引导集群与业务集群 kubeconfig 上下文
  status: draft
scope:
  lifecycle: [bootstrap, workload-cluster-install, operations]
  components: [k3s, kubectl, kubeconfig]
provenance:
  sources:
    - path: knowledge-development/raw-sources/incident-reports/网上问题.csv
      rows: [37, 65]
---

# KNOWLEDGE-DEPLOY-005：共部署节点上的引导集群与业务集群 kubeconfig 上下文

共部署节点上可能同时存在引导 k3s 和业务 Kubernetes 两套访问上下文。环境变量改变并不保证 kubectl 自动切换到业务集群；节点重启后 k3s kubeconfig 也可能按历史路径或内容重新生成。

定位“引导节点丢失”或“kubectl 仍指向 k3s”时，应显式核对：

- kubectl 当前 KUBECONFIG 和 context。
- /etc/rancher/k3s/k3s.yaml 与业务集群 kubeconfig。
- 命令是否通过 --kubeconfig 指定目标。
- 重启前后 kubeconfig 文件是否被重置。

本知识不规定默认上下文，具体路径和切换行为必须按目标版本验证。

