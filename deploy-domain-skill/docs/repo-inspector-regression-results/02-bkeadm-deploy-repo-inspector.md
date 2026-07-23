# bkeadm deploy-repo-inspector 审查报告

## 摘要

严格执行“通用基线冻结 → Knowledge Pack 路由 → 领域增量 → 合并复核”。确认 **13 个正式问题：严重 7、重要 6**；其中冻结通用问题 7 个、领域增量 6 个，未删除任何冻结问题。最高风险集中在制品信任链、引导控制面凭据、默认管理员和失败返回语义。

## 仓库画像

- Git HEAD：`6884ffcaeacb59807ba6cdbaa35cc823e16b0c0a`
- 审计路径：`knowledge-development/raw-sources/code/bkeadm`
- 文件：201 个，其中 Go 154 个

## 审计范围与覆盖

| 模块 | 检查方式 | 状态 |
|---|---|---|
| CLI、初始化和 K3s | 入口、状态、错误传播和凭据链路深读 | 已覆盖 |
| 在线仓库和制品下载 | 来源、TLS、完整性、写入和安装链路深读 | 已覆盖 |
| Console/OAuth | 默认账号、密钥生成、Helm 参数和日志链路深读 | 已覆盖 |
| 构建与 Registry | HTTP/TLS、凭据、版本和关键入口深读 | 已覆盖 |
| 大型生成 Manifest 与全部测试 | 规则扫描和问题对应测试定向阅读 | 部分覆盖 |

验证方式为只读静态审计；`go test ./...` 在离线、本地工具链条件下长时间无输出后终止。

## 命中的领域知识

- 架构基线：`KNOWLEDGE-DEPLOY-009`
- Rules：制品一致性、最小化引导服务暴露、证据策略和部署评审
- 直接确认 FM：FM-012（HostIP）、FM-021（latest）、FM-050（旧 K3s 容器残留）
- 明确排除：FM-005、FM-035、FM-040；其余缺少当前仓可达证据的 FM 保留为线索或排除
- 原始契约：命令参考、安装包完整性校验、在线/离线安装和自定义仓库资料

## 两阶段结果

| ID | 阶段 | 级别 | 结论 |
|---|---|---:|---|
| G-001 | 通用 | 严重 | `DownloadFile` 未 Flush，文件为空或截断 |
| G-002 | 通用+领域 | 严重 | HTTP 下载高权限制品且无完整性验证 |
| G-003 | 通用 | 严重 | 固定 K3s server/join token |
| G-004 | 通用+领域 | 严重 | 管理 kubeconfig 写成 `0644` |
| G-005 | 通用 | 重要 | `bke init` 吞掉错误并返回成功 |
| G-006 | 通用 | 重要 | HTTP 请求无超时和取消边界 |
| G-007 | 通用+领域 | 严重 | 镜像元数据查询跳过 TLS 并携带凭据 |
| D-001 | 领域 | 重要 | HostIP 取公共默认路由出口 |
| D-002 | 领域 | 重要 | 关键版本默认 `latest` |
| D-003 | 领域 | 重要 | 旧 K3s 容器删除错误被忽略 |
| D-004 | 领域 | 重要 | 外部仓库模式仍启动本地服务 |
| D-005 | 领域 | 严重 | 公开默认平台管理员凭据 |
| D-006 | 领域 | 严重 | OAuth/JWT 密钥经 stdout、文件、argv 泄露 |

## 问题

### 1. [严重][已确认][通用] 下载函数未 Flush，在线制品为空或截断

- 触发路径：`bke init` → `SourceInit` → `utils.DownloadFile`。
- 证据：`utils/download.go:127-132` 创建 `bufio.Writer`、`io.Copy` 后直接返回；`utils/download_test.go:108-119` 把空结果当预期。
- 影响：Chart、containerd、CNI、kubectl、Console 工具可能损坏。
- 建议：直接写文件或检查 `Flush`；临时文件、摘要校验后原子重命名；修正测试。

### 2. [严重][已确认][通用+领域] HTTP 下载 root 制品且无完整性验证

- 触发路径：`--otherSource` → runtime/tool 下载 → `RuntimeInstall` 或 `/usr/bin/runc`。
- 证据：`cmd/init.go:302-305`、`online.go:570-590`、`utils/download.go:109-132`、`dockerd/daemon.go:265-272`。
- 领域依据：安装包完整性文档要求 PGP、checksum 和包摘要；命令参考存在 HTTPS 示例，与 HTTP-only 实现冲突。
- 影响：网络攻击者可投递 root 级恶意二进制。
- 建议：强制 HTTPS、固定摘要/签名、失败删除临时文件并返回非零状态。

### 3. [严重][已确认][通用] K3s 使用公开固定加入令牌

- 证据：`pkg/infrastructure/k3s/k3s.go:319-332,578-617`，两种 runtime 路径使用相同固定 token，并暴露 API/加入端口。
- 影响：网络可达者可尝试未授权加入引导控制面或节点。
- 建议：每次初始化生成高熵 token，通过 `0600` 文件或安全通道传递并限制端口来源。

### 4. [严重][已确认][通用+领域] 管理 kubeconfig 被改写为 `0644`

- 证据：`utils/constants.go:117,121`、`k3s.go:127-133`、`install_console.go:375-378`。
- 影响：本地普通用户可读取 cluster-admin 私钥并接管引导集群。
- 建议：统一 `0600`；组件使用独立最小权限身份；轮换已暴露 kubeconfig。

### 5. [重要][已确认][通用] 初始化失败仍可能退出码为 0

- 触发路径：Cobra `Run` → 无返回值 `Initialize()` → 各阶段仅日志后 return。
- 证据：`cmd/init.go:329-332`、`pkg/initialize/initialize.go:103-153`、`cmd/root.go:45-46`。
- 影响：CI/Ansible 误判成功，在部分初始化主机继续运行。
- 建议：改为 `RunE` 和 `Initialize() error`；错误携带阶段信息；命令测试断言非零退出。

### 6. [重要][已确认][通用] HTTP 请求无超时和取消边界

- 证据：`utils/download.go:65,94,110`、`online.go:514`、`pkg/build/repotrack.go:182,212-321`。
- 影响：黑洞地址或慢服务使 root 安装和构建永久挂起。
- 建议：显式 Client 和 Transport 超时；传递 context；使用有上限退避。

### 7. [严重][已确认][通用+领域] Registry 元数据查询跳过 TLS 并发送凭据

- 证据：`pkg/build/repotrack.go:212-224,270-279,318-329`。
- 影响：Nexus/Harbor/Registry 凭据和 tag/manifest 可被窃取或篡改，污染离线包。
- 建议：默认系统 CA；支持 CA bundle/ServerName；不安全模式必须显式启用；最终镜像固定 digest。

### 8. [重要][已确认][领域增量] HostIP 依赖公共默认路由，可能选错网卡

- 触发路径：未传 `--hostIP` → UDP dial `8.8.8.8:53` → 地址写入 K3s advertise address/TLS SAN。
- 证据：`utils/utils.go:25-35,100-112`、`cmd/init.go:109-117`、`k3s.go:328-330,588-591`。
- 领域依据：FM-012；命令文档把 HostIP 描述为必填。
- 影响：多网卡或管理/业务网隔离环境生成不可达 API 或错误证书 SAN。
- 建议：多网卡强制显式选择；按目标网络/CIDR 选择并验证本地可监听性。

### 9. [重要][已确认][领域增量] 关键组件默认 `latest`

- 证据：`cmd/init.go:213-216,363-366`、`pkg/config/config.go:199,425-441`、`bkeconsole/consts.sh:28-30`。
- 领域依据：RULE-DEPLOY-003、FM-021；原始命令参考存在固定默认版本。
- 影响：在线结果随时间漂移，离线制品错配，升级和回滚不可复现。
- 建议：发布级版本锁和 digest；开发模式才允许 `latest`；启动前校验 Manifest/Chart/CRD/镜像版本域。

### 10. [重要][已确认][领域增量] 删除旧 K3s 容器失败被忽略

- 证据：`k3s.go:294-333,628-636` 忽略 Docker/containerd 删除错误后创建同名容器。
- 领域依据：FM-050。
- 影响：卡死或异常旧容器导致重试持续名称冲突，无法自愈。
- 建议：检查删除错误并轮询不存在；区分健康运行、异常残留和已删除状态。

### 11. [重要][已确认][领域增量] 外部仓库模式仍启动本地仓库服务

- 证据：`initialize.go:497-537`、`repository.go:322-335`、`pkg/server/yum_registry.go:87-145`。
- 领域依据：最小化引导服务暴露规则。
- 影响：无必要端口冲突、无认证 Yum 内容服务和额外攻击面。
- 建议：建立按实际依赖启动的服务矩阵；外部仓模式跳过本地服务；必要服务绑定管理 IP 并鉴权。

### 12. [严重][已确认][领域增量] 控制台部署公开默认平台管理员

- 触发路径：Console 安装 → apply default-user → NodePort 30010 对外。
- 证据：`default-user.yaml:4-12`、`installOauthAndUser.sh:335-388`、`ingress-nginx.yaml:369-379`、`install_console.go:314-319`。
- 领域依据：安装文档公开默认口令 `admin/test@1234`。
- 影响：攻击者可能在合法管理员首次登录前抢登为 `platform-admin`。
- 建议：每部署唯一高熵密码或强制输入；一次性、短时有效；首次启动限制网络来源。

### 13. [严重][已确认][领域增量] OAuth/JWT 密钥经 stdout、文件和 argv 暴露

- 证据：`installOauthAndUser.sh:160-245,361-369`、`install_console.go:427-449`。
- 影响：密钥进入进程列表、失败日志、备份和长期明文文件，可用于伪造会话/JWT。
- 建议：Secret/受限 values 文件或 stdin 传递；禁止输出；可靠清理；轮换既有密钥。

## 候选线索

1. Chart 下载失败只告警后继续：`online.go:298-304`；影响与下载截断/退出码问题重合，未单列正式问题。
2. 工作区目录和文件被递归放宽为 `0755/0644`：`initialize.go:1166-1205`；尚缺必然存在独立敏感材料的证明。

## 做得好的方面

- 两阶段流程中 7 个冻结 G 问题全部保留，没有被领域知识静默覆盖。
- 对 FM-005、FM-035、FM-040 等不适用历史问题进行了显式排除，没有把相似描述直接当作缺陷。
- 相邻代码已有 `0600` 安全权限常量和部分有界等待实现，可作为修复基线。
- 领域原始文档用于闭合版本、默认凭据和制品信任链，但正式结论仍以目标仓代码为依据。

## 未覆盖与开放问题

- 动态测试未完成，结论以静态可达证据为主。
- Knowledge Pack/FM 为 draft，只作为候选和影响依据。
- 未联网核查依赖 CVE，也未验证真实 K3s、Registry 和 Console 运行行为。
