---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainKnowledge
metadata:
  id: KNOWLEDGE-DEPLOY-009
  title: openFuyao 安装部署总体架构与生命周期基线
  status: draft
  updatedAt: "2026-07-20"
scope:
  lifecycle:
    - precheck
    - artifact-preparation
    - bootstrap
    - management-plane-install
    - workload-cluster-install
    - addon-install
    - scale-out
    - scale-in
    - upgrade
    - rollback
    - uninstall
  components:
    - bkeadm
    - bkeagent
    - installer-website
    - installer-service
    - cluster-api
    - cluster-api-provider-bke
    - BKECluster
    - BKENode
    - kube-apiserver
    - k3s
    - containerd
    - kubelet
    - calico
    - coredns
provenance:
  sources:
    - type: documentation
      path: knowledge-development/raw-sources/docs/installation_guide/installation_process.md
      locator: 安装流程
    - type: documentation
      path: knowledge-development/raw-sources/docs/installation_guide/before_you_start.md
      locator: Cluster-API简介、部署工具、部署形态、注意事项
    - type: documentation
      path: knowledge-development/raw-sources/docs/installation_guide/online_bootstrap_cluster_installation.md
      locator: 安装步骤
    - type: documentation
      path: knowledge-development/raw-sources/docs/installation_guide/offline_bootstrap_cluster_installation.md
      locator: 环境准备、安装步骤
    - type: documentation
      path: knowledge-development/raw-sources/docs/installation_guide/service_cluster_deployment_guide_(linux_backend).md
      locator: 管理集群、业务集群、扩缩容操作指南
    - type: documentation
      path: knowledge-development/raw-sources/docs/user_guide/cluster_installation_deployment/cluster_lifecycle_management.md
      locator: 实现原理、系统逻辑视图、生命周期操作
    - type: code
      path: knowledge-development/raw-sources/code/cluster-api-provider-bke
      locator: BKECluster、BKENode API、controller 和 webhook
    - type: code
      path: knowledge-development/raw-sources/code/installer-service-master
      locator: 集群生命周期 API、BKECluster 和 BKENode 资源操作
---

# openFuyao 安装部署总体架构与生命周期基线

## 1. 这份基线解决什么问题

本文件为安装部署领域任务提供一张共同的“大地图”，帮助分析者在阅读单个仓库或文件前先理解：

- 引导节点、管理集群和业务集群之间的关系。
- 前端、后端、Kubernetes API、Cluster API、bkeagent 和节点执行链。
- 安装、扩缩容、升级和卸载位于哪个生命周期阶段。
- 一个局部变更可能影响哪些上游条件和下游阶段。

本文件状态为 `draft`。其中“已确认”表示当前本地文档或代码快照可以支持该关系；“条件成立”表示必须同时满足标明的部署模式、拓扑或版本条件；“待确认”不得作为代码缺陷的独立依据。

## 2. 总体生命周期

```mermaid
flowchart LR
    A[环境预检] --> B[制品准备与完整性校验]
    B --> C{部署模式}
    C -->|在线| D[在线初始化引导集群]
    C -->|离线| E[构建并导入离线制品]
    E --> F[离线初始化引导集群]
    D --> G[创建管理集群]
    F --> G
    G --> H[创建业务集群]
    H --> I[安装 Addon 与平台组件]
    I --> J[健康运行]
    J --> K[扩容或缩容]
    J --> L[升级]
    L --> M[升级验证或失败恢复]
    J --> N[删除或卸载]
    K --> J
    M --> J
```

### 生命周期门禁

| 进入阶段 | 进入前应成立的条件 | 当前依据 | 结论等级 |
|---|---|---|---|
| 制品准备 | 目标 OS、架构、部署模式和版本已确定 | 安装须知、离线安装指南 | 已确认 |
| 引导集群初始化 | 环境满足要求；安装包已获取并按要求校验；离线场景制品已导入 | 安装流程、在线/离线引导集群指南 | 已确认 |
| 管理集群创建 | 引导集群相关 Pod 正常，Cluster API/provider 可用，目标节点可访问 | 在线引导集群指南、集群生命周期管理 | 已确认 |
| 业务集群创建 | 存在可承担管理职责的控制集群；节点信息、仓库和版本配置可用 | 安装须知、后端部署指南 | 已确认 |
| 扩缩容 | 目标集群处于健康状态；扩容节点未被占用 | 集群生命周期管理、后端部署指南 | 已确认 |
| 升级 | 集群健康；升级路径和目标版本有效；升级期间避免并行操作 | 集群生命周期管理、升级指南 | 已确认 |
| 删除/卸载 | 已确认目标集群、节点、数据和挂载范围 | 集群生命周期管理、引导集群指南 | 已确认 |

## 3. 集群层级与控制关系

```mermaid
flowchart TB
    User[用户或运维人员]
    BKEADM[bkeadm / bke]
    Bootstrap[引导节点上的 K3s]
    BootstrapCAPI[Cluster API + provider-bke]
    LocalRepos[镜像 / Chart / HTTP 仓库]
    MgmtAgent[管理集群节点 bkeagent]
    Mgmt[管理集群 Kubernetes]
    MgmtUI[openFuyao 管理面]
    MgmtCAPI[管理侧 Cluster API 能力]
    WorkloadAgent[业务集群节点 bkeagent]
    Workload[业务集群 Kubernetes]

    User --> BKEADM
    BKEADM --> Bootstrap
    Bootstrap --> BootstrapCAPI
    Bootstrap --> LocalRepos
    BootstrapCAPI --> MgmtAgent
    MgmtAgent --> Mgmt
    Mgmt --> MgmtUI
    Mgmt --> MgmtCAPI
    MgmtUI --> MgmtCAPI
    MgmtCAPI --> WorkloadAgent
    WorkloadAgent --> Workload
    LocalRepos --> MgmtAgent
    LocalRepos --> WorkloadAgent
    BootstrapCAPI -. 小规模或特定拓扑下直接管理 .-> WorkloadAgent
```

### 需要特别注意的拓扑差异

- 已确认：引导节点运行轻量 K3s，并承载引导阶段所需的 Cluster API/provider 和安装部署组件。
- 已确认：引导侧负责创建管理集群；管理面提供业务集群创建、删除、扩缩容和升级入口。
- 条件成立：小规模部署可由引导侧直接创建业务集群；中大型部署通常先创建管理集群，再由管理集群管理业务集群。
- 待分析任务必须先确认“当前由哪个 Kubernetes API Server 和 kubeconfig 承担控制源”，不能固定假设所有业务集群都由引导 K3s 或管理集群中的某一方控制。
- 条件成立：引导节点与业务/管理节点共部署时，K3s 与 Kubernetes、端口、网络、目录和 kubeconfig 可能相互影响，应作为特殊拓扑处理。

## 4. 声明式控制与节点执行链

```mermaid
flowchart LR
    UI[installer-website]
    Service[installer-service]
    API[kube-apiserver]
    CR[BKECluster / BKENode 等 CR]
    Controller[Cluster API / provider-bke controller]
    Command[节点任务或命令资源]
    Agent[bkeagent]
    Node[目标节点]
    Status[状态 / 事件 / 执行结果]

    UI -->|提交集群配置或生命周期操作| Service
    Service -->|查询或修改资源| API
    API --> CR
    CR --> Controller
    Controller --> Command
    Command --> API
    API -->|监听资源| Agent
    Agent -->|环境检查、安装、脚本和节点操作| Node
    Agent --> Status
    Status --> API
    API --> Controller
    Controller -->|聚合状态| CR
    CR --> Service
    Service --> UI
```

### 控制链中的核心事实

| 对象 | 核心职责 | 关键输入 | 关键输出 | 结论等级 |
|---|---|---|---|---|
| `installer-website` | 收集并展示集群配置和生命周期操作 | 用户输入、后端状态 | API 请求、页面状态 | 已确认 |
| `installer-service` | 处理前端请求并操作 Kubernetes 资源 | API 请求、BKE 资源 | BKECluster/BKENode 查询或修改 | 已确认 |
| `kube-apiserver` | 保存声明式资源和状态，提供控制面交互入口 | CR、状态、命令 | watch 事件和持久化状态 | 已确认 |
| `BKECluster` | 描述集群期望配置和聚合状态 | 版本、仓库、网络、Addon、节点关联 | 集群状态和事件 | 已确认 |
| `BKENode` | 描述节点身份、连接信息和角色 | IP、凭据、角色、集群标签 | 节点状态和生命周期动作 | 已确认 |
| Cluster API/provider-bke | 调谐期望状态、生成节点任务并汇总结果 | BKECluster/BKENode 等资源 | 任务、状态和事件 | 已确认 |
| `bkeagent` | 监听 API 资源并在宿主机执行节点任务 | 命令资源、节点环境 | 执行结果、节点状态 | 已确认 |
| `bkeadm` | 初始化引导环境并发起集群部署 | 安装包、配置、命令参数 | K3s、仓库服务、Cluster API 和集群配置 | 已确认 |

### 审查这条链时必须追踪

1. 用户输入是否在前端、后端、CR 和 controller 之间保持同一语义。
2. 默认值、字段名、命名空间和版本是否在各层一致。
3. controller 创建的任务是否能被正确的 bkeagent 观察。
4. agent 执行失败、超时或部分成功时，结果能否回传并驱动正确状态转换。
5. 重试、切换监听 API Server、扩缩容和升级并发时，是否可能重复执行或跳过节点。

## 5. 节点安装与运行依赖

```mermaid
flowchart LR
    Config[节点与集群配置]
    Access[网络 / SSH / 权限 / 时间]
    Artifacts[镜像 / 二进制 / Chart / 系统包]
    Agent[bkeagent]
    Runtime[containerd 或目标容器运行时]
    Kubelet[kubelet]
    Register[节点向 API Server 注册]
    Ready[Node Ready]
    Network[Calico 或其他网络 Addon]
    DNS[CoreDNS]
    Platform[平台及业务 Addon]

    Config --> Agent
    Access --> Agent
    Artifacts --> Agent
    Agent --> Runtime
    Runtime --> Kubelet
    Kubelet --> Register
    Register --> Ready
    Ready --> Network
    Network --> DNS
    DNS --> Platform
```

### 依赖解释

- 已确认：节点执行链依赖可达的 API Server、正确的节点身份和 bkeagent 所需权限。
- 已确认：选择 containerd 作为运行时时，kubelet 的启动和 Pod 运行依赖 containerd 配置及可用性。
- 已确认：在线/离线安装都依赖镜像、二进制和 Chart 等制品能够按配置解析和获取；离线场景通常指向本地仓库服务。
- 已确认：Kubernetes 网络和 DNS 属于 Addon/集群可用性链路的一部分；具体安装顺序和健康门禁必须以目标版本实现为准。
- 条件成立：只有在特定镜像认证插件必须等待 kubelet 工作时，启动前同步预拉镜像才可能形成认证依赖环；该结论来自 `FM-DEPLOY-001`，目前不是全版本铁律。
- 待确认：Calico、CoreDNS 与其他 Addon 在所有版本中的严格先后关系。审计时应读取目标版本代码、Manifest 和健康检查实现。

## 6. 制品与配置面

```mermaid
flowchart TB
    UserConfig[用户配置]
    Defaults[产品默认值]
    ClusterCR[BKECluster]
    ImageRepo[镜像仓库]
    HttpRepo[HTTP / 二进制仓库]
    ChartRepo[Chart 仓库]
    Certs[CA / 证书 / 认证配置]
    Renderer[controller / 模板渲染]
    Nodes[节点配置与安装任务]

    UserConfig --> ClusterCR
    Defaults --> ClusterCR
    ImageRepo --> ClusterCR
    HttpRepo --> ClusterCR
    ChartRepo --> ClusterCR
    Certs --> ImageRepo
    Certs --> ChartRepo
    ClusterCR --> Renderer
    Renderer --> Nodes
```

### 制品和配置约束

- 仓库地址由 domain、IP、port、prefix、namespace 等多段信息组成时，各阶段必须使用一致的解析规则。
- 自定义证书、仓库认证和节点侧运行时配置必须在实际拉取或访问发生前落盘并生效。
- 在线和离线分支应生成语义等价的最终配置，但制品来源、认证方式和可达性检查不同。
- 配置校验不能只检查 YAML 结构，还要检查 IP、凭据、仓库内容、版本和拓扑等业务有效性。
- 制品版本应可追溯且避免无意使用 `latest`；安装包、镜像、Chart、二进制和配置之间需要保持版本一致。

## 7. 生命周期操作的稳定约束

### 创建

- 直接使用 Kubernetes API 创建资源时，文档要求先创建命名空间，再提交 BKENode，最后提交 BKECluster。
- 创建结果必须以集群状态、节点状态和关键组件健康共同确认，不能只以资源创建成功为完成。

### 扩容和缩容

- 扩缩容前确认集群健康。
- 扩容节点应是未被其他集群占用的干净节点。
- 缩容必须把用户选择的节点稳定映射到正确的 BKENode/Machine 和宿主机，避免索引或状态漂移导致误删。
- 操作未结束时避免并行发起其他生命周期动作。

### 升级

- 先确认当前版本、目标版本、升级路径、集群健康和制品可用性。
- 升级是跨节点、跨组件的状态过程，必须处理部分成功、重试、恢复和最终版本核对。
- 当前文档快照中的版本示例不一致，不能将某一篇文档中的版本范围外推到所有目标仓库。

### 删除和卸载

- 删除、reset、目录清理和挂载卸载属于高风险操作。
- 创建失败和创建成功的集群可能采用不同清理路径。
- 验证范围应包含进程、容器、挂载、端口、文件、证书、agent、Kubernetes 资源和宿主机状态。

## 8. 版本与来源边界

当前本地文档快照存在不同发布时间或版本语境：

- `before_you_start.md` 记录的组件版本包括 Kubernetes `v1.34.3` 和 containerd `v2.1.1`。
- `cluster_lifecycle_management.md` 的升级示例包含 Kubernetes `v1.28.8` 到 `v1.29.1`。
- 后端部署示例还包含其他 openFuyao/Kubernetes 版本和 `latest`。

因此：

1. 本文件只把多来源一致支持的组件职责和控制关系作为总体基线。
2. 具体版本、默认值、端口、安装顺序和状态语义必须回到目标版本代码和对应文档核实。
3. 事故 Failure Mode 只能在其版本、组件、部署模式和触发条件匹配时作为候选知识。
4. 未标明版本的关系不能自动视为所有历史和未来版本都成立。

## 9. 第一版待审核项

- 管理集群创建完成后，Cluster API/provider-bke 在引导侧与管理侧的迁移、复制或职责切换方式。
- bkeagent 切换监听 API Server 的准确时点、状态门禁和失败恢复规则。
- 管理集群与业务集群是否安装 `cluster-api`、`openfuyao-system-controller` 等 Addon 的版本化差异。
- containerd、kubelet、网络 Addon、CoreDNS 在各版本中的严格安装和健康检查顺序。
- 在线、离线和增量安装对镜像、Chart、二进制仓库的完整优先级和回退规则。
- 集群创建、扩缩容、升级、删除之间允许和禁止的并发组合。
