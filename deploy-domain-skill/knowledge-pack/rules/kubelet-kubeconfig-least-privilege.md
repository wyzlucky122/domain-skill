---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainRule
metadata:
  id: RULE-DEPLOY-001
  title: kubelet 必须使用最小权限 kubeconfig
  status: draft
  updatedAt: '2026-07-16'
scope:
  lifecycle:
    - bootstrap
    - workload-cluster-install
  components:
    - kubelet
    - kct
  versions:
    - gh-2512
provenance:
  - type: incident-report
    path: knowledge-development/raw-sources/incident-reports/工行问题26年5月后.csv
    row: 9
    digest: sha256:c1e846fe1980fe359979c5500267dd22d6d39486825e500faccfb95189d4847a
governance:
  reviewRequired: true
  notes: 事故记录生成的规则草稿，需确认所有安装路径和版本。
---

# kubelet 必须使用最小权限 kubeconfig

## 规则

安装或生成 kubelet 配置时，必须为 kubelet 使用专用的 `/etc/kubernetes/kubelet.conf` 或等价的最小权限凭据，不得复用 `/etc/kubernetes/admin.conf`。

## 原因

事故记录显示，引导集群部署业务集群时，kct 曾将 kubelet 配置为使用 `admin.conf`。该文件具有集群管理员权限，超出 kubelet 执行节点职责所需的权限范围。

这类问题的核心是权限边界错误，不是一个以运行失败为主要表现的 Failure Mode，因此沉淀为 Rule。

## 检查方法

1. 检索安装脚本、模板、Manifest 和生成配置中的 kubelet kubeconfig 路径。
2. 检查 kubelet 实际进程参数和 systemd unit。
3. 解析凭据身份，并检查对应 RBAC 权限。
4. 确认首次安装、扩容、升级和重试路径均未回退到 admin 凭据。

## 合规示例

```text
--kubeconfig=/etc/kubernetes/kubelet.conf
```

## 不合规示例

```text
--kubeconfig=/etc/kubernetes/admin.conf
```

## 验证

- kubelet 能完成节点注册、状态上报和必要资源访问。
- kubelet 身份不能执行集群管理员操作。
- 移除 admin 权限后，安装、扩容和升级主流程仍正常。

## 来源

- `knowledge-development/raw-sources/incident-reports/工行问题26年5月后.csv` 物理行 9。
- 来源建议的修正方向：kct 改用 `/etc/kubernetes/kubelet.conf`。

> 本规则为 draft，适用组件和历史版本需要领域人员审核。

