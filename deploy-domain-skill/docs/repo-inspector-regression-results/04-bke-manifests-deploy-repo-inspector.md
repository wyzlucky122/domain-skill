# bke-manifests-master deploy-repo-inspector 审查报告

## 摘要

严格完成“通用基线冻结 → 领域知识路由 → 增量审计 → 合并复核”。最终确认 **11 个去重问题：严重 8、重要 3**；冻结 G 7 个、领域 D 4 个，冻结问题保留率 100%。领域阶段将两个通用候选升级为正式问题，并新增 TLS 主动降级与宿主机 Shell 注入。

## 仓库画像

- Git HEAD：`6884ffcaeacb59807ba6cdbaa35cc823e16b0c0a`
- 审计路径：`knowledge-development/raw-sources/code/bke-manifests-master`
- 规模：235 个文件、147 个 YAML/YAM、15 个 Shell、36 个 Addon/组件目录

## 审计范围与覆盖

| 模块 | 检查方式 | 状态 |
|---|---|---|
| 根构建入口、`bkeinitscript/`、`clusterextra/` | 逐文件完整阅读和执行链复核 | 已覆盖 |
| etcd backup、system-controller | 生命周期、失败恢复和宿主机权限深读 | 已覆盖 |
| bkeagent、CAPI、数据组件 | 凭据、RBAC、TLS、模板和服务入口深读 | 已覆盖 |
| 网络、存储、GPU、监控 Addon | 全量规则扫描和高风险段深读 | 部分覆盖 |
| 大型生成清单和压缩前端制品 | 文件盘点和关键模式扫描 | 部分覆盖 |

未进行真实模板渲染、集群部署、联网 CVE 或上游镜像内部实现验证。

## 命中的领域知识

- Rules：deployment-review、evidence-policy、test-coverage、failure-mode-governance、release-artifact-consistency、clean-host、kubeconfig least privilege、minimize bootstrap exposure
- Knowledge：架构基线、自定义仓库解析、运行时兼容和 source boundaries
- 确认 FM：FM-021（固定版本目录引用 latest）；FM-053 只用于解释清理失败的影响
- 排除/证据不足：FM-002、005、055、043、037、030、018、001
- 原始资料：安装包完整性、Addon 使用、前后处理、在线/离线增量部署、自定义仓库

## 两阶段结果

| ID | 阶段 | 级别 | 结论 |
|---|---|---:|---|
| G-001 | 通用+领域 | 严重 | 固定管理/数据库凭据随清单交付 |
| G-002 | 通用+领域 | 严重 | Secret 位于 Namespace 之前 |
| G-003 | 通用+领域 | 严重 | bkeagent kubeconfig 存入 ConfigMap |
| G-004 | 通用+领域 | 严重 | etcd 备份失败仍成功并清理旧快照 |
| G-005 | 通用+领域 | 重要 | 镜像清理脚本首次读取即崩溃 |
| G-006 | 通用+领域 | 严重 | runc 下载失败未传播并继续重启 Docker |
| G-007 | 通用+领域 | 重要 | NFS 失败仍写 fstab 并报告成功 |
| D-001 | 领域增量 | 重要 | 版本化 Manifest 仍绑定 `latest` |
| D-002 | 领域增量 | 严重 | NUMA 安装器自动关闭 TLS 校验 |
| D-003 | 领域增量 | 严重 | system-controller 长期保留宿主机特权 |
| D-004 | 领域增量 | 严重 | Addon 参数形成宿主机 Shell 注入 |

## 问题

### 1. [严重][已确认][通用+领域] 固定管理和数据库凭据公开交付

- 触发路径：应用 Addon/system-controller 清单 → 服务使用固定凭据启动 → NodePort/Service 可达者登录。
- 证据：
  - Harbor：`openfuyao-system-controller/latest/...yaml:11-13`、`v25.03/...yaml:70-75`
  - MinIO：`minio.yaml:56-62,91-95`
  - MySQL：`mysql/5.7/mysql.yaml:4921-4989`
  - Postgres：`postgres.yaml:88-91`
  - Redis：`redis-all.yaml:61-65`
- 影响：镜像、对象和数据库可被读取、篡改或删除；Harbor 凭据进一步影响制品供应链。
- 领域依据：这些文件是 Addon/增量安装实际入口；敏感配置必须每环境隔离。
- 修复建议：部署时生成或引用独立 Secret；轮换全部现存默认凭据；增加静态凭据门禁。

### 2. [严重][已确认][领域增量] NUMA 安装器在信任失败时自动关闭 TLS 校验

- 触发路径：HTTPS/OCI 仓库 → CA 缺失或首次 `helm repo add` 失败 → 自动设置 `--insecure-skip-tls-verify` → 以通配 RBAC 安装 Chart。
- 证据：`kubernetes/numa-affinity-package/v0.0.2/numa-affinity-package.yaml:62-63,93-120,145-178,201-228,258-266,293-319`。
- 影响：恶意 Chart 可创建高权限 Pod、读取 Secret 或接管集群。
- 领域依据：Addon 文档说明框架不校验 Chart 内容；完整性文档要求信任链通过后才部署。
- 修复建议：CA 失败必须阻断；不安全模式仅允许显式审计开关；验证 Chart provenance/digest；收窄安装 RBAC。

### 3. [严重][已确认][领域增量] Addon 参数可形成宿主机 Shell 命令注入

- 触发路径：有权修改 BKECluster Addon 参数的主体输入 Shell 元字符 → 模板渲染 → bkeagent 以特权节点权限执行。
- 证据：`clusterextra/nfs-mount.sh/agent-command.yaml:22-26`、`update-runc.sh/agent-command.yaml:21-25`、`clusterextra/latest/extra.yaml:140-143,176-179`、`bkeagent.yaml:59-61,83-85`。
- 影响：声明式配置跨越到节点 root 命令执行，可修改运行时和宿主机文件。
- 领域依据：Addon 文档确认 Param 注入模板；架构基线确认 Command 由 bkeagent 在节点执行。
- 修复建议：Command 改为固定可执行文件和参数数组；对 URL/IP/路径结构化校验；拒绝元字符、控制字符和前导选项。

### 4. [严重][已确认][通用+领域] bkeagent kubeconfig 存入 ConfigMap

- 触发路径：`.kubeconfig` 渲染进 `kube-system` ConfigMap → DaemonSet 挂载并作为认证身份使用。
- 证据：`kubernetes/bkeagent/latest/bkeagent.yaml:1-8,63-66,87-90,107-109`。
- 影响：ConfigMap 读取者可能获得 Agent 身份；凭据更容易进入导出和诊断流程。
- 修复建议：改用 Secret、只读挂载和最小权限身份；核查读取者并轮换凭据。

### 5. [严重][已确认][通用+领域] etcd 备份失败仍可能成功并删除旧快照

- 触发路径：CronJob → endpoint health → snapshot save 返回值未检查或所有端点失败 → 无条件执行保留清理。
- 证据：`etcd_backup_cronjob.yaml:7-15`、`build/images/etcd_backup/backup.sh:1-20`。
- 影响：任务显示成功但无有效新备份，连续失败期间还会缩短可恢复窗口。
- 修复建议：显式检查返回码；临时快照通过 `snapshot status` 验证后原子重命名；成功后才清理旧快照；全部失败非零退出并告警。

### 6. [严重][已确认][通用+领域] runc 下载失败仍继续重启 Docker

- 触发路径：Command → 下载器直接覆盖 `/usr/bin/runc` → 失败分支只日志 → 更新脚本继续重启 Docker。
- 证据：`clusterextra/update-runc.sh/agent-command.yaml:21-25`、`file-downloader.sh:28,46-48`、`update-runc.sh:27-32`。
- 影响：留下空或截断 runtime，重启后节点工作负载无法创建或恢复。
- 领域依据：完整性文档要求签名/SHA-256；自定义仓库文档把 runc 列为受支持制品。
- 修复建议：临时文件、签名/摘要和版本自检、原子替换、备份回滚；任何失败非零退出。

### 7. [严重][已确认][通用+领域] Secret 早于 Namespace，首次安装失败

- 证据：`openfuyao-system-controller/latest/...yaml:4-22,85-99`，其他两个版本相同。
- 领域依据：在线/离线文档要求先创建 Namespace，再 apply controller。
- 影响：核心管理面全新安装无法一次完成，Deployment 因缺失 Secret 阻塞。
- 修复建议：Namespace 置首或拆分更高序号文件；增加空集群一次 apply 和重复 apply 测试。

### 8. [严重][已确认][领域增量] system-controller 安装后长期保留特权宿主机根挂载

- 触发路径：initContainer 完成安装 → 主容器无限 sleep → 仍保留 privileged、hostPID、hostNetwork 和宿主机 `/` 可写挂载。
- 证据：`openfuyao-system-controller/latest/...yaml:39-58,120-123,133-163`。
- 影响：镜像、进程或 exec 主体一旦失陷，可长期修改控制平面宿主机。
- 领域依据：架构基线区分安装期和健康运行期，安装临时权限不应延伸到长期运行。
- 修复建议：安装改成有界 Job/initContainer；常驻控制器移除 root hostPath、hostPID 和 privileged；卸载使用独立短生命周期任务。

### 9. [重要][已确认][领域增量] 固定版本目录仍引用 `latest`

- 证据：`cluster-api/v1.3.2/003-cluster-api-bke.yaml:2853`、`v1.1.4/cluster-api-bke.yaml:2563`、`v1.4.3/004-manage.yaml:72`、`numa-affinity-package/v0.0.1|2/...yaml:51`。
- 领域依据：RULE-DEPLOY-003、FM-021；在线/离线文档要求使用对应实际 tag。
- 影响：历史版本安装、离线包重建和回滚随 tag 漂移，不可复现或产生版本偏斜。
- 修复建议：统一版本清单和 digest；CI 禁止版本目录出现 `latest`；纯离线验证全部镜像可解析。

### 10. [重要][已确认][通用+领域] 镜像清理任务首次读取即崩溃

- 证据：`clean-docker-images.py:77-81,124-145,201-203`、`clusterextra/latest/extra.yaml:102-107`。
- 影响：计划清理从不执行，长期可能耗尽 `/var` 并破坏镜像拉取和节点调谐。
- 修复建议：正确 decode；覆盖 bytes/str、空列表、Docker 失败和定时任务端到端测试。

### 11. [重要][已确认][通用+领域] NFS 失败仍写入 fstab 并报告成功

- 触发路径：Addon Command → 包安装或 mount 失败 → 返回值未检查 → 仍追加 `/etc/fstab`。
- 证据：`clusterextra/nfs-mount.sh/agent-command.yaml:22-26`、`package-downloader.sh:23-35`、`nfs-mount.sh:27-53`。
- 影响：任务假成功、挂载不可用，重启后持续尝试错误 NFS 项。
- 修复建议：检查所有返回码；验证挂载来源/类型/读写后再原子更新 fstab；重入按完整源、目标和类型匹配。

## 候选线索

1. Jenkins 设置 `DownloadService.noSignatureCheck=true`；缺少真实插件下载和网络路径证据。
2. bkeagent-deployer 256Mi 限制可能触发历史复制 OOM；缺少目标版本内存实测。
3. NFS CSI 文档参数少于模板字段；可能由 provider 默认值补齐，暂不能确认契约缺陷。

## G/D 合并与排除

- 7 个冻结 G 全部保留；未被领域阶段删除或降级。
- 通用候选“版本目录 latest”由 RULE-DEPLOY-003、FM-021 和文档闭环，升级为 D-001。
- 通用候选“长期特权 root 挂载”经安装期/运行期边界闭环，升级为 D-003。
- Jenkins 签名候选仍缺可达下载链，未强行升级。
- FM-002、005、055、043、037、030、018、001 均因目标仓缺少对应实现或直接证据而排除为正式问题。

## 做得好的方面

- bkeagent-deployer 配置 HTTPS 探针和资源 requests/limits。
- etcd 证书通过只读 Secret 挂载。
- NUMA 下载有重试上限、失败退出和文件存在性检查；问题集中在 TLS 信任降级。
- 多数核心镜像已固定版本；Addon 文件普遍通过数字前缀表达资源顺序。

## 未覆盖与开放问题

- 未验证模板渲染后的 Kubernetes schema、调度、Webhook 和探针行为。
- 未读取 provider-bke、bkeagent 和 system-controller 镜像内部实现。
- 未联网查询上游组件 CVE；Knowledge Pack/FM 为 draft，正式结论均由目标仓证据闭环。
