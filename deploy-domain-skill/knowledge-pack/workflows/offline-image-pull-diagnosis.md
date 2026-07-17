---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainWorkflow
metadata:
  id: WORKFLOW-DEPLOY-004
  title: 离线环境镜像拉取故障诊断
  status: draft
scope:
  lifecycle: [artifact-preparation, bootstrap, workload-cluster-install, upgrade, operations]
  components: [registry, containerd, k3s, coredns]
provenance:
  sources:
    - path: knowledge-development/raw-sources/incident-reports/网上问题.csv
      rows: [10, 33, 40, 48, 59, 64, 72]
---

# WORKFLOW-DEPLOY-004：离线环境镜像拉取故障诊断

## 流程

1. 记录原始镜像名、期望重定向地址和节点实际解析结果。
2. 检查离线包是否包含目标镜像及正确架构、版本和 digest。
3. 检查 containerd/k3s registry 配置、certs.d、CA、认证和域名映射。
4. 检查引导节点重启后 registry IP、密钥和 hosts 是否变化。
5. 检查 CoreDNS 是否可用、是否形成 loop，以及 DNS/ClusterIP 路径。
6. 区分 ImagePullBackOff、认证失败、证书失败、域名解析失败和镜像不存在。
7. 采用可逆方式验证修复，不能以永久禁用安全校验或依赖缓存作为终态方案。

## 成功标准

所有目标节点能从指定离线仓按固定版本拉取镜像，节点重启后配置仍有效，且不存在依赖历史缓存的假成功。

