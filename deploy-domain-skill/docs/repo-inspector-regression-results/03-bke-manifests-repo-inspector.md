# bke-manifests-master 通用 repo-inspector 审查报告

## 摘要

该仓库存放 openFuyao/BKE 的 Kubernetes Addon 清单和节点初始化脚本，并作为 sidecar 内容由 provider 安装。确认 **9 个正式问题：严重 4、重要 5**。最高风险为固定凭据与 NodePort 组合、跨集群 Webhook 私钥，以及未经校验覆盖宿主机 `runc`。

## 仓库画像

- Git HEAD：`6884ffcaeacb59807ba6cdbaa35cc823e16b0c0a`
- 审计路径：`knowledge-development/raw-sources/code/bke-manifests-master`
- 文件：235 个受跟踪文件
- 主要内容：146 个 Kubernetes YAML/YAM、12 个宿主机脚本、Dockerfile/Makefile、RPM 仓库和镜像迁移脚本
- 交付入口：根 `Dockerfile` 将 `kubernetes/` 和 `bkeinitscript/` 打包；`clusterextra/**/agent-command.yaml` 通过 BKE Agent 执行宿主机 Shell
- 测试现状：未发现仓库测试目录或 CI 配置

## 审计范围与覆盖

| 模块 | 检查方式 | 状态 |
|---|---|---|
| 根 README、Go、Dockerfile、Makefile | 完整阅读 | 已覆盖 |
| `bkeinitscript/` | 12 个脚本及 Command 调用链完整阅读 | 已覆盖 |
| `kubernetes/clusterextra/` | 全部入口完整阅读 | 已覆盖 |
| `openfuyao-system-controller/` | 四版本对比和关键路径深读 | 已覆盖 |
| MinIO/MySQL/Postgres/Redis | 凭据、网络、存储、探针深读 | 已覆盖 |
| VPA/Cluster API | TLS Secret、挂载和信任链深读 | 已覆盖 |
| Prometheus | selector 和工作负载标签交叉检查 | 已覆盖 |
| 其余 Addon | 凭据、RBAC、特权、hostPath、NodePort、镜像和探针扫描 | 部分覆盖 |
| Grafana 生成制品 | 盘点和交付关系检查 | 部分覆盖 |

只读验证包括文件盘点、敏感模式扫描、Python AST 解析、模板中和后的 YAML 启发式解析和 Service selector 交叉检查。未联网、未安装依赖、未连接集群。

## 问题

### 1. [严重][已确认] MinIO 固定根凭据通过 NodePort 对所有节点开放

- 一句话结论：API/Console 分别暴露 `30900/30901`，并使用公开固定凭据 `minio/minio123`。
- 触发路径：部署 MinIO 清单 → 任一节点 NodePort → 固定 root 凭据登录。
- 证据：`kubernetes/minio/2023-04-20/minio.yaml:51-62,90-99`。
- 影响：对象可被读取、覆盖、删除，持久数据和管理配置失守。
- 修复建议：每部署生成 Secret；默认取消 NodePort；增加 TLS、网络策略和访问源限制；轮换既有凭据。

### 2. [严重][已确认] system-controller 复用固定 Harbor 管理员凭据

- 一句话结论：`latest`、`v1.0.1`、`dev-aiaio` 使用相同 Harbor、数据库和 Registry 密码，并交给特权安装器。
- 证据：
  - `kubernetes/openfuyao-system-controller/latest/openfuyao-system-controller.yaml:4-13,64-71,85-99,120-163`
  - `v1.0.1/...yaml:10-13`
  - `dev-aiaio/...yaml:10-13`
- 影响：跨集群共享管理员凭据，可篡改镜像、项目和数据库。
- 修复建议：移除 Manifest 密码；安装时生成独立 Secret；轮换现存环境并审计管理员操作。

### 3. [严重][已确认] VPA 与 Cluster API Webhook 私钥随清单交付

- 一句话结论：CA 私钥和服务端私钥进入源码及 Addon 镜像，并被控制器实际挂载。
- 证据：
  - `kubernetes/vpa/0.10.0/vpa.yaml:1218-1221,1236-1245`
  - `kubernetes/cluster-api/v1.4.3/001-webhook-secrets.yaml:10-28`
  - `002-cluster-api.yaml:24195-24198`
  - `003-cluster-api-bke.yaml:4402-4406`
- 影响：攻击者可冒充或签发受信 Webhook 证书，破坏 Admission 信任边界。
- 修复建议：集群内动态签发；CA 私钥不交给业务工作负载；轮换既有证书和 Secret。

### 4. [严重][已确认] 未校验下载内容便覆盖 `/usr/bin/runc`

- 触发路径：Command CR → `update-runc.sh {{.httpRepo}}` → 下载器直接写 `/usr/bin/runc` → chmod → 重启 Docker。
- 证据：`kubernetes/clusterextra/update-runc.sh/agent-command.yaml:21-25`、`bkeinitscript/file-downloader.sh:25-45`、`bkeinitscript/update-runc.sh:24-30`。
- 影响：被劫持的源可获得节点 root 持久执行，并中断容器运行时。
- 修复建议：固定 HTTPS 来源和版本/digest；验证签名及 SHA-256；临时文件、自检、备份、原子替换和失败回滚。

### 5. [重要][已确认] Secret 早于 Namespace，干净集群首次安装失败

- 触发路径：首次 apply 单文件 → namespaced Secret 返回 namespace not found → Namespace 后创建 → Deployment 缺 Secret。
- 证据：`openfuyao-system-controller/latest/...yaml:4-23,85-99`；`v1.0.1`、`dev-aiaio` 同序。
- 影响：首次安装部分成功并卡住，需要人工重放。
- 修复建议：Namespace 置于首个文档；部署器遇到对象失败立即终止；增加空集群一次 apply 测试。

### 6. [重要][已确认] 镜像清理脚本首次读取输出即抛出 `TypeError`

- 一句话结论：`bytes.decode` 同时收到错误位置参数和 `encoding` 关键字。
- 证据：`bkeinitscript/clean-docker-images.py:62-81,137-145`、`clusterextra/latest/extra.yaml:102-107`。
- 影响：定时清理确定性失效，长期可能造成 Docker 数据盘耗尽。
- 修复建议：改为 `decode('utf-8')`；覆盖 bytes/string、空列表和命令失败测试；监控 cron 退出码。

### 7. [重要][已确认] Prometheus Operator Service selector 拼写错误

- 一句话结论：Service 选择 `promethe`，Deployment 标签为 `prometheus-operator`。
- 证据：`kubernetes/prometheus/v2.11.0/002-prometheus-operator.yaml:11109-11182`。
- 影响：Service Endpoint 为空，Operator 自监控和相关告警出现盲区。
- 修复建议：修正 selector；为所有 selector Service 加入渲染后 Pod 标签匹配检查。

### 8. [重要][已确认] 多个数据库使用固定弱密码

- 证据：Postgres `postgres/postgres`：`postgres.yaml:81-94`；Redis `admin`：`redis-all.yaml:61-64`；Katib MySQL root `test`：`mysql.yaml:70-115`；旧 MySQL Operator 固定密码：`mysql/5.7/mysql.yaml:4769-4923`。
- 影响：已进入集群网络的攻击者可用公开凭据横向访问、修改或删除数据。
- 修复建议：每部署独立 Secret、最小权限账号、密码轮换和默认拒绝 NetworkPolicy。

### 9. [重要][已确认] Kubelet 镜像构建关闭所有 RPM 签名校验

- 证据：`build/images/k8s-components/kubelet/Centos-Base-amd64.repo:1-29`、`Centos-Base-arm64.repo:1-24` 均 `gpgcheck=0`；Dockerfile 使用这些仓安装 kubelet。
- 影响：仓库或链路被破坏时，恶意 RPM 可污染发布到所有节点的高权限镜像。
- 修复建议：启用 `gpgcheck/repo_gpgcheck`；固定并验证 GPG 指纹、基础镜像 digest；生成 SBOM 和镜像签名。

## 候选线索

1. 多个长期 ServiceAccount 拥有 `cluster-admin` 或通配权限；缺少实际 API 调用和租户访问边界。
2. bkeagent kubeconfig 存在 ConfigMap：`kubernetes/bkeagent/latest/bkeagent.yaml:1-8`；需确认 kubeconfig 内容及读取 RBAC。
3. NFS 参数未经引用进入 Shell：`clusterextra/nfs-mount.sh/agent-command.yaml:22-25`；需追踪上游校验与可控主体。
4. 218 个镜像声明无一固定 digest，4 个显式 `latest`；需核验外部 Registry immutable/signature 策略。

## 做得好的方面

- Argo Controller 使用非 root、只读根文件系统并禁止提权。
- 多数核心控制器配置 readiness/liveness probe。
- 交付清单设置只读权限、脚本设置执行权限。
- 目标范围内无符号链接或目录联接逃逸。

## 未覆盖与开放问题

- 110/146 个 Kubernetes 文件包含模板，未取得真实参数或 API Server 验证。
- 未核验组件 CVE、Webhook 当前证书有效期和真实 RBAC。
- 生成型前端制品和大型上游清单未逐行审阅。

