---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainWorkflow
metadata:
  id: WORKFLOW-DEPLOY-001
  title: containerd 无响应时的证据优先诊断与受控恢复
  status: draft
  updatedAt: '2026-07-16'
scope:
  lifecycle:
    - operations
    - scale-out
  components:
    - containerd
    - kubelet
  versions:
    - v26.03
provenance:
  - type: incident-report
    path: knowledge-development/raw-sources/incident-reports/网上问题.csv
    row: 6
    digest: sha256:19c3ad53a41a869d26740d9f7a9511fe3ad576e0ccf10695d56d85aac2ece4ac
governance:
  reviewRequired: true
  safety: destructive cleanup from the source is intentionally not automated
  notes: 原事故明确写有未定位完成，因此本流程不能视为已验证恢复规范。
---

# containerd 无响应时的证据优先诊断与受控恢复

## 触发条件

节点出现以下组合现象时使用本流程：

- master 变为 NotReady。
- `containerd` 进程无响应。
- `crictl ps` 执行报错或超时。
- 问题发生在扩容或安装 NPU operator 等操作之后。

## 重要限制

原始事故记录明确标注“未定位完成”。因此：

- 不能把 containerd 无响应直接认定为最终根因。
- 不能把来源中的目录删除命令作为默认修复。
- 在收集证据前不得清理 `/var/lib/containerd`、运行时挂载或其他状态目录。
- 对生产或有状态节点执行停止服务、卸载挂载、删除数据前，必须获得明确授权并确认回滚、数据和工作负载影响。

## 阶段一：保护现场

1. 记录节点、集群、containerd、kubelet 和相关工作负载状态。
2. 保存 containerd 与 kubelet journal、进程堆栈、挂载、磁盘和 inode 信息。
3. 保存 `crictl info`、`crictl ps` 的错误原文及超时表现。
4. 确认节点是否可安全隔离、迁移或排空工作负载。

## 阶段二：区分候选原因

依次检查：

- containerd 进程是否存活但无响应。
- containerd socket 是否存在且客户端连接正确。
- 磁盘、inode、挂载或文件系统是否异常。
- kubelet 与 containerd 的启动顺序及重启次数。
- NPU operator 或其他插件是否引入运行时挂载、配置或资源压力变化。
- 问题是否能在没有扩容或插件操作时复现。

## 阶段三：受控恢复

优先采用可逆操作：

1. 在确认工作负载影响后隔离节点。
2. 保存配置和必要状态。
3. 按产品支持流程重启 containerd，必要时再重启 kubelet。
4. 每一步后检查 socket、`crictl`、Pod 和 Node 状态。
5. 若必须清理运行时状态或挂载，停止并进入专项变更流程，不在本通用工作流中自动执行。

## 成功标准

- containerd API 可响应。
- `crictl ps` 正常。
- kubelet 与容器运行时连接恢复。
- Node 恢复 Ready。
- 受影响 Pod 恢复或被明确处置。
- 已保存足够证据继续分析根因，避免恢复后丢失现场。

## 来源

- `knowledge-development/raw-sources/incident-reports/网上问题.csv` 物理行 6。
- 来源曾给出停止服务、卸载挂载及删除 containerd 状态目录的规避步骤；由于根因未闭环且操作具有破坏性，本工作流没有将其作为默认步骤。

> 本工作流为 draft，需要运行时和节点运维专家审核后才能晋级。

