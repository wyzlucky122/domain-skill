# Repo Inspector 领域知识回归审查报告

## 1. 报告信息

- 测试日期：2026-07-21
- 测试对象：3 个 openFuyao 安装部署代码仓或源码快照
- 审查方式：每个仓库分别使用通用 `repo-inspector` 和领域 `deploy-repo-inspector`
- Agent 数量：6 个独立 Agent
- 执行约束：只读审查，不修改业务代码，不联网，不安装依赖，不启动服务

本报告中的“已确认”表示已经通过当前源码、配置或调用链完成静态证据闭环，不代表已经在真实集群中动态复现。

## 2. 测试对象

1. `C:\Users\wangyingzhuo\cluster-api-provider-bke`
2. `C:\Users\wangyingzhuo\bkeadm-master`
3. `C:\Users\wangyingzhuo\domain-skill\knowledge-development\raw-sources\code\bkeadm`

三个目标目录均按源码快照边界进行审查；缺少独立 Git 元数据时，不使用外层仓库的分支、commit 或工作区状态。

## 3. 汇总结论

| 审查类型 | 问题实例数量 |
|---|---:|
| 三次通用 Skill | 18 |
| 三次领域 Skill 最终结果 | 35 |
| 两组独立 Agent 共同发现 | 4 |
| 领域 Skill 内部通用阶段 | 27 |
| Knowledge Pack 确认新增 | 8 |
| 去重后的领域新增类型 | 7 |

领域 Skill 内部冻结了 27 个通用基线问题，领域阶段新增 8 个具有代码证据的问题实例：

```text
领域知识有效增益率 = 8 / 27 = 29.6%
```

同一次领域审查中，冻结的通用候选均得到保留或复核，没有被领域知识静默删除：

```text
通用候选可追溯率 = 27 / 27 = 100%
```

但不同独立 Agent 对相同通用问题的复现率较低：

```text
跨 Agent 通用问题复现率 = 4 / 18 = 22.2%
```

因此，本轮可以证明 Knowledge Pack 能带来领域增益，但全仓审查的跨次稳定性仍需通过固定覆盖清单和黄金回归用例提升。

## 4. 外部 A/B 对照

问题匹配按“相同根因 + 相同触发路径”判断，不只比较标题。

| 代码仓 | 通用组 | 领域组 | 共同发现 | 领域组独有 | 通用组未复现 |
|---|---:|---:|---:|---:|---:|
| cluster-api-provider-bke | 8 | 6 | 1 | 5 | 7 |
| bkeadm-master | 5 | 11 | 1 | 10 | 4 |
| raw-sources/code/bkeadm | 5 | 18 | 2 | 16 | 3 |
| 合计 | 18 | 35 | 4 | 31 | 14 |

“领域组独有”不能全部归因于领域知识，因为两个独立 Agent 可能选择不同模块进行深读。真正由领域阶段新增的问题，应以领域 Skill 内部的 `D-` 标记和代码证据为准。

## 5. cluster-api-provider-bke

### 5.1 通用 repo-inspector：8 项

| 级别 | 问题 | 主要位置 |
|---|---|---|
| 严重 | `BKENode.spec.hostname` 未经安全处理进入远程 root Shell，可造成命令注入 | `common/cluster/validation/validation.go`、`pkg/phaseframe/phaseutil/ssh.go` |
| 严重 | SSH 客户端接受任意 Host Key，存在中间人攻击风险 | `pkg/remote/ssh.go:64` |
| 严重 | 节点 SSH 密码使用源码内固定 AES 密钥和固定 IV | `common/security/security.go:24` |
| 严重 | OCI 升级路径默认关闭 TLS 证书校验 | `utils/capbke/config/config.go:61`、`pkg/oci/client.go` |
| 重要 | SSH 命令完成后才读取 stdout/stderr，大输出可能死锁 | `pkg/remote/ssh.go:119` |
| 重要 | SFTP 打开本地文件失败时对 nil 文件执行 `Close`，可能 panic | `pkg/remote/sftp.go:55` |
| 重要 | 多节点执行在 Context 取消时可能错误释放 semaphore 或永久阻塞 | `pkg/remote/multicli.go` |
| 重要 | BKEMachine 组合集群读取失败时吞掉错误且不重新排队 | `controllers/capbke/bkemachine_controller.go:136` |

### 5.2 deploy-repo-inspector：6 项

| 阶段 | 级别 | 问题 | 主要位置或知识依据 |
|---|---|---|---|
| G | 严重 | BKENode SSH 密码使用公开固定密钥和固定 IV | `common/security/security.go:25` |
| G + 领域 | 严重 | 集群私钥和客户端私钥以 `0644` 权限落盘 | `utils/bkeagent/pkiutil/certs.go`、证书文档契约 |
| G | 重要 | 默认 Manifest 通过无鉴权 Metrics Service 暴露 pprof | `cmd/capbke/main.go`、`hack/deploy/cluster-api-bke.yaml` |
| D | 重要 | 发行及离线制品路径仍默认使用 `latest` | RULE-DEPLOY-003、FM-DEPLOY-021 |
| D | 重要 | 时间同步任务不存在时环境预检仍返回成功 | FM-DEPLOY-015、RULE-DEPLOY-002 |
| D | 重要 | 删除/reset 忽略关闭 bkeagent 的创建和等待错误 | FM-DEPLOY-018 |

领域新增代码证据：

- `builder/capbke/Dockerfile:19`：`ARG AGENT_VERSION=latest`
- `config/default/manager_image_patch.yaml:25`：使用 `addons:latest`
- `pkg/job/builtin/kubeadm/env/check.go:315-321`：未找到时间同步任务时返回 `nil`
- `pkg/phaseframe/phases/ensure_delete_or_reset.go:447-448`：忽略关闭 Agent Command 的 `New` 和 `Wait` 结果

## 6. bkeadm-master

### 6.1 通用 repo-inspector：5 项

| 级别 | 问题 | 主要位置 |
|---|---|---|
| 严重 | `registry sync` 默认跳过源端和目标端 TLS 校验，并接受任意镜像签名 | `cmd/registry.go`、`pkg/registry/registry.go` |
| 重要 | 构建输出路径和配置字段被直接拼入 `sh -c` | `pkg/global/global.go:99`、`pkg/build/sources.go` |
| 重要 | 多个构建 goroutine 可能重复关闭 channel，并发错误计数存在竞争 | `pkg/build/build.go`、`pkg/build/patch.go` |
| 重要 | 多个 HTTP 和 Registry 请求没有超时 | `utils/download.go`、`pkg/registry/registry.go` |
| 重要 | README 声明的 `build online-image` 命令实际没有注册 | `README-en.md`、`cmd/build.go` |

### 6.2 deploy-repo-inspector：11 项

| 阶段 | 级别 | 问题 |
|---|---|---|
| G + 领域 | 严重 | 固定 Webhook TLS 私钥随源码交付并部署到所有集群 |
| G | 严重 | K3s 使用公开、固定且跨安装复用的集群 Token |
| G | 严重 | `otherRepo`、版本等参数未经安全处理进入特权 Shell |
| G + 领域 | 重要 | OAuth/JWT 密钥进入终端、明文文件和 Helm 进程参数 |
| G + 领域 | 重要 | 容器、Cluster API 和 Console 等等待循环缺少超时 |
| G | 重要 | K3s 就绪检查耗尽重试后仍返回成功 |
| G + 领域 | 重要 | 在线、离线可执行制品缺少摘要或签名验证 |
| G + 领域 | 重要 | HTTP 请求没有 Deadline，可能永久阻塞 |
| D | 重要 | 自动 HostIP 优先选择公共 DNS 出口路由地址 |
| D | 重要 | 离线发行清单大量使用 `latest` |
| D | 重要 | 外部制品仓场景仍无条件启动本地 YUM 服务 |

领域新增代码证据：

- `cmd/init.go:111`：未指定 HostIP 时优先调用 `GetOutBoundIP`
- `assets/offline-artifacts.yaml:103-163`：大量组件使用 `latest`
- `assets/offline-artifacts.yaml:329-354`：下载地址和 Chart 包使用 `latest`
- `pkg/initialize/initialize.go:528`：无条件调用 `repository.YumServer`

候选线索：

- reset 清理范围可能超过 BKE 资源所有权边界。
- `UnTar` 的路径穿越防护无法从当前仓库确认。
- 引导 K3s 与业务集群 kubeconfig 的共部署恢复语义不明确。
- 干净宿主机预检可能不完整。
- `Makefile` 中的 `go test .` 不会递归运行子包测试。

## 7. raw-sources/code/bkeadm

### 7.1 通用 repo-inspector：5 项

| 级别 | 问题 | 主要位置 |
|---|---|---|
| 严重 | 固定 K3s Token 且 API 端口对外绑定 | `pkg/infrastructure/k3s/k3s.go` |
| 严重 | 管理员 kubeconfig 被以 `0644` 重建 | `pkg/infrastructure/k3s/k3s.go` |
| 严重 | `src-tls-verify` 语义反转，启用验证反而跳过 TLS 检查 | `pkg/registry/download.go` |
| 严重 | `build --target` 进入 `sh -c` 形成命令注入 | `pkg/global/global.go` |
| 严重 | OAuth/JWT 密钥输出到日志并残留在明文文件中 | `pkg/initialize/bkeconsole/installOauthAndUser.sh` |

### 7.2 deploy-repo-inspector：18 项

#### 严重问题

| 阶段 | 问题 |
|---|---|
| G | 管理员 kubeconfig 以 `0644` 写入 |
| G | 所有安装共享固定 K3s Token，API 监听所有地址 |
| G | 初始化参数进入 root Shell，可能形成命令注入 |
| G | 未配置自定义 CA 时默认关闭 Registry TLS 校验 |

#### 重要问题

| 阶段 | 问题 |
|---|---|
| G | 下载返回前没有 Flush 缓冲区，文件可能为空或缺少尾部 |
| G | Docker 镜像保存失败被错误返回为成功 |
| G | Pull/Push 日志文件创建失败后继续解引用 nil 文件 |
| G | 节点就绪等待超时后仍返回成功 |
| G | Kubernetes 资源只创建不更新，重入会静默保留旧配置 |
| G | containerd、kubelet 配置安装错误被吞掉 |
| G | Cluster API、Console 和容器等待循环没有超时 |
| G | 使用 `strings.TrimLeft` 解析 HTTP URL，可能破坏主机名 |
| G | 移除内置 NFS 时杀死宿主机所有 `nfsd` 进程 |
| G | 服务删除失败或没有容器运行时时仍报告成功 |
| G | 默认 kubelet 配置包含测试夹具和占位内容 |
| D | 自动 HostIP 选择缺少带内网络约束 |
| D | K3s 将 Registry 容器 IP 固化到 `ExtraHosts`，缺少地址变化调谐 |

#### 一般问题

| 阶段 | 问题 |
|---|---|
| G | `bke command info/remove` 缺少参数时可能索引越界 panic |

领域新增代码证据：

- `cmd/init.go:111`：未指定 HostIP 时选择出口路由地址
- `pkg/infrastructure/k3s/k3s.go:606`：Registry 地址写入 K3s 容器 `ExtraHosts`

未计入正式问题的高可能领域问题：默认 `oFVersion=latest` 可能破坏发行制品一致性。

## 8. Knowledge Pack 确认新增的问题

| 仓库 | 领域新增问题 | 知识来源 |
|---|---|---|
| cluster-api-provider-bke | 发行和离线制品默认使用 `latest` | RULE-DEPLOY-003、FM-DEPLOY-021 |
| cluster-api-provider-bke | 时间同步任务不存在时预检仍返回成功 | FM-DEPLOY-015、RULE-DEPLOY-002 |
| cluster-api-provider-bke | reset 忽略关闭 bkeagent 的创建和等待错误 | FM-DEPLOY-018 |
| bkeadm-master | 自动选择公共 DNS 出口地址作为引导 HostIP | FM-DEPLOY-012 |
| bkeadm-master | 离线发行清单大量使用 `latest` | RULE-DEPLOY-003、FM-DEPLOY-021 |
| bkeadm-master | 外部制品源场景仍启动本地 YUM 服务 | RULE-DEPLOY-004 |
| raw bkeadm | 自动选择出口地址作为 HostIP | FM-DEPLOY-012；与上一项为跨快照重复问题 |
| raw bkeadm | Registry 地址固化到 K3s `ExtraHosts` | FM-DEPLOY-016 |

## 9. 优先处理建议

建议优先处理以下风险：

1. 固定 Token、固定加密密钥和随源码交付的私钥。
2. kubeconfig 与私钥文件权限过宽。
3. Shell 命令注入。
4. TLS 校验默认关闭或语义反转。
5. OAuth/JWT 密钥泄露。
6. 错误被吞掉并错误报告成功。
7. 无限等待、取消失效和并发状态错误。
8. 离线制品使用 `latest` 且缺少完整性校验。

## 10. 后续改进方向

1. 将通用阶段结果作为候选集冻结，领域阶段逐项标记 `confirmed`、`enhanced`、`downgraded` 或 `excluded`。
2. 建立固定的“模块 → 入口 → 外部输入 → 高风险资源 → 测试”覆盖清单。
3. 将本报告中已经静态确认的问题整理为黄金回归用例。
4. 后续回归重点统计通用候选可追溯率、黄金问题召回率、领域新增确认率和跨次审查复现率。
5. 对高风险问题在隔离环境补充动态故障注入、权限、网络、重启和离线安装验证。

