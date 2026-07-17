---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainWorkflow
metadata:
  id: WORKFLOW-DEPLOY-005
  title: bkeagent 推送与 SSH 连接故障诊断
  status: draft
scope:
  lifecycle: [management-plane-install, workload-cluster-install, scale-out]
  components: [bkeagent, SSH, BKENode, Command]
provenance:
  sources:
    - path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      sheet: 6.25号现场支撑问题记录
      row: 7
---

# WORKFLOW-DEPLOY-005：bkeagent 推送与 SSH 连接故障诊断

## 目标

区分网络、认证、节点架构、文件传输、远端启动和状态回传问题，形成可复核的 push agent 失败证据。

## 安全限制

不得在日志中记录明文密码或私钥；不得为了验证连通性关闭生产安全策略。重置凭据、替换 agent 或清理节点必须获得授权。

## 执行流程

1. 记录目标节点、端口、账号、认证方式、任务 ID、开始时间和超时设置。
2. 保存 BKECluster/BKENode/Command 状态、事件和调谐器中对应任务的完整日志。
3. 从实际执行节点验证路由、DNS、TCP 22 和 SSH 握手，区分网络超时、拒绝与认证失败。
4. 核对密码是否过期、账号是否锁定、sudo 是否可用，但不要输出凭据内容。
5. 核对目标架构、待推送二进制摘要、远端目录空间和权限。
6. 检查文件是否完整落盘、服务是否启动、agent 是否监听及状态是否成功回传。
7. 若失败状态未进入 BKENode 聚合状态，单独记录为状态传播问题，不用“仍在 Initialing”替代真实失败原因。

## 判断分支

| 条件 | 动作 |
|---|---|
| TCP 连接失败 | 转入网络路径诊断并保留源、目标和防火墙证据 |
| SSH 认证失败或密码过期 | 由凭据负责人恢复后重新验证 |
| 传输成功但 agent 未启动 | 检查架构、权限、动态库、systemd 与 agent 日志 |
| agent 已运行但任务不完成 | 检查监听上下文、Command 状态和回传链路 |

## 成功标准

能够把失败归入明确阶段，保存不含秘密的证据，并验证 agent 启动、监听和状态回传全部完成。

