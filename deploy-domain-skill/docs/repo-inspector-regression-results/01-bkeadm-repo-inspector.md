# bkeadm 通用 repo-inspector 审查报告

## 摘要

审计对象为以 root 权限初始化 Kubernetes/openFuyao、构建离线包和同步镜像仓库的 Go CLI。确认 **8 个正式问题：严重 6、重要 2**。最高风险是固定 Webhook 私钥、HTTP 供应链执行、OAuth 密钥泄露和 TLS 校验反向。另有两个公开 registry 子命令确定性不可用。

## 仓库画像

- 审计模式：`git-repository`
- Git HEAD：`6884ffcaeacb59807ba6cdbaa35cc823e16b0c0a`
- 审计路径：`knowledge-development/raw-sources/code/bkeadm`
- 规模：201 个文件；154 个 Go 文件、13 个 Shell、19 个 YAML
- 核心入口：`main.go`、`cmd/`
- 核心模块：`pkg/initialize`、`pkg/build`、`pkg/registry`、`pkg/executor`、`pkg/cluster`、`pkg/agent`、`pkg/reset`
- 主要风险边界：root 命令执行、外部制品、证书密钥、镜像仓库 TLS、集群初始化状态机

## 审计范围与覆盖

| 模块 | 检查方式 | 状态 |
|---|---|---|
| `cmd/` | CLI 入口和参数契约逐项阅读 | 已覆盖 |
| `pkg/initialize/` | 初始化、仓库、CAPI、Console 关键链路深读 | 已覆盖 |
| `pkg/registry/` | TLS、认证和公开命令深读 | 已覆盖 |
| `pkg/build/` | 并发、下载、归档和失败协调深读 | 已覆盖 |
| `pkg/executor/` | 系统命令、Docker、containerd、K8s 边界深读 | 已覆盖 |
| `pkg/cluster/`、`pkg/agent/` | 公共入口及文件/K8s 调用链 | 已覆盖 |
| `pkg/reset/`、`pkg/server/` | 危险命令和关键路径 | 部分深入 |
| `assets/`、内嵌 Manifest | 敏感信息和高风险配置扫描 | 部分深入 |
| 测试 | 全量盘点，问题对应测试定向阅读 | 部分深入 |

未安装依赖、未联网。为保持目标仓只读，未运行会写 Go 缓存的动态测试。

## 问题

### 1. [严重][已确认] Cluster API 为所有环境安装同一组公开 Webhook TLS 私钥

- 一句话结论：两组 TLS 私钥随源码和二进制交付，并在每次初始化时安装为 Kubernetes Secret。
- 触发场景：`bke init` → `ensureClusterAPI` → `DeployClusterAPI` → 写出内嵌模板 → 安装 Secret。
- 代码证据：
  - `pkg/initialize/clusterapi/webhook-secrets.yaml:10-28`
  - `pkg/initialize/clusterapi/clusterapi.go:38,56,185`
- 影响：任何取得源码或二进制的主体都拥有全部复用环境的 Webhook 服务端私钥，TLS 身份隔离失效。
- 分级依据：私钥已公开且跨环境复用，影响所有使用该版本初始化的集群。
- 修复建议：删除仓库私钥；每集群动态签发；轮换所有既有环境证书并审计暴露范围。

### 2. [严重][已确认] `--otherSource` 强制 HTTP，系统工具未经校验即以 root 安装执行

- 一句话结论：程序拒绝非 HTTP 源，并从 HTML 列表下载 `yq/jq/helm/cfssl` 等文件，不校验摘要或签名即安装执行。
- 触发场景：攻击者控制网络或 HTTP 源；用户执行 `bke init --otherSource http://...`。
- 代码路径：参数检查 → `SourceInit/EnsureConsoleTools` → 目录列表 → 下载 → `installConsole.sh`。
- 代码证据：
  - `cmd/init.go:302`
  - `pkg/initialize/repository/online.go:453,512,537`
  - `pkg/initialize/bkeconsole/installConsole.sh:92,104,116,128,681`
- 影响：恶意制品被写入 `/usr/local/bin` 并以 root 执行，bootstrap 主机和集群可被接管。
- 修复建议：默认强制 HTTPS；维护 SHA-256/签名；校验后原子安装；禁止按远端 HTML 文件名直接信任可执行文件。

### 3. [严重][已确认] OAuth 核心密钥进入 stdout、明文文件和失败日志

- 一句话结论：signing、encryption 和 JWT private key 被 `echo`、明文落盘；脚本后续失败会把完整输出写入错误日志。
- 触发路径：Console 安装 → OAuth 脚本生成密钥 → 后续 Chart/Helm 失败 → Go 返回 combined output → 上层记录错误。
- 代码证据：
  - `pkg/initialize/bkeconsole/installOauthAndUser.sh:361-375`
  - `pkg/initialize/bkeconsole/install_console.go:446-448`
  - `pkg/initialize/initialize.go:878`
- 影响：日志读取者或本机用户可能获得会话签名、加密和 JWT 私钥；文件权限受 umask 影响且未清理。
- 修复建议：禁止输出秘密；使用 Secret API、stdin 或 `0600` 临时文件；可靠清理；错误链脱敏；轮换既有密钥。

### 4. [严重][已确认] 多个 `*-tls-verify` 开关启用时反而关闭 TLS 校验

- 一句话结论：用户要求验证 TLS 后，代码设置 `DockerInsecureSkipTLSVerify=true`；Manifest 路径还无条件跳过验证。
- 触发路径：`registry inspect/delete/download/manifests` → 构造 `SystemContext` → HTTPS registry。
- 代码证据：
  - 帮助与参数：`cmd/registry.go:324-366`
  - 反向逻辑：`pkg/registry/manifests.go:115`、`delete.go:47`、`download.go:132`
  - 无条件跳过：`pkg/registry/manifests.go:192,237`
  - 相邻正确语义：`pkg/registry/registry.go:439-448`
- 影响：凭据、镜像元数据、下载内容和删除请求可遭中间人攻击。
- 修复建议：统一布尔语义；仅在 `!TLSVerify` 时跳过；默认验证；为最终 `SystemContext` 增加单元测试。

### 5. [严重][已确认] `registry delete` 参数契约互斥，命令永远不可用

- 一句话结论：Cobra 要求至少两个参数，而业务实现只接受恰好一个参数。
- 触发场景：传一个参数时入口拒绝；传两个及以上时 `Delete()` 拒绝。
- 代码证据：`cmd/registry.go:203`、`pkg/registry/delete.go:27`、`cmd/registry_test.go:490,760`。
- 影响：全部用户无法使用该公开删除命令，自动化确定性失败。
- 修复建议：入口使用 `cobra.ExactArgs(1)`；增加真实入口到业务函数的命令级测试。

### 6. [严重][已确认] `registry list-tags` Run 回调未调用业务逻辑

- 一句话结论：Run 只复制参数后返回，不访问仓库、不输出 tag，且可能以成功状态退出。
- 代码证据：`cmd/registry.go:126-133`、`cmd/registry_test.go:350`。
- 影响：功能为空操作，脚本可能把无输出误判为成功。
- 修复建议：实现并调用 `ListTags`；传播请求和解析错误；测试断言业务调用及输出。

### 7. [重要][已确认] 并发失败非原子关闭 channel，可触发 panic

- 一句话结论：多个 goroutine 都执行“先检查、再 close”，并并发修改共享错误计数。
- 触发场景：普通或 patch 包构建中两个以上收集任务近同时失败。
- 代码证据：`pkg/build/build.go:103,144,165`、`pkg/build/patch.go:100`、`pkg/build/transfersyncimage.go:350`。
- 影响：第二次关闭 channel 触发 `close of closed channel`，错误汇总和清理被绕过；计数存在数据竞争。
- 修复建议：使用 `sync.Once`、`errgroup` 或单协调者；共享计数使用原子或锁；增加同步双失败和 race 测试。

### 8. [重要][已确认] 初始化存在无 deadline 的无限重试和就绪等待

- 一句话结论：永久 RBAC、清单或调度错误会使 `bke init` 永不返回。
- 触发路径：Cluster API 安装错误或 Console Pod 永久非 Ready → 循环重试，无 context/最大次数。
- 代码证据：`pkg/initialize/clusterapi/clusterapi.go:70,82`、`pkg/initialize/bkeconsole/install_console.go:493,499,555,576`。
- 影响：自动化无法判定失败或回滚，节点长期停留在部分初始化状态。
- 修复建议：统一传递 context 和总 deadline；永久错误立即失败；超时返回最后错误和未 Ready 原因。

## 候选线索

1. `bash -c` 拼接 repo、版本和 HostIP，可能形成命令注入：`install_console.go:162,435`；尚缺完整输入可达性证明。
2. 固定 `EncryptedPassword` 可能对应公开默认管理员口令：`default-user.yaml:9`；需核对解密和首次登录策略。
3. 外部归档解压是否防路径穿越取决于未随仓交付的依赖实现：`utils/tar.go:143`。
4. 默认 HTTP 客户端无 timeout 且多处无界 `io.ReadAll`：`utils/download.go:65-110`、`online.go:524`。

## 做得好的方面

- CAPI Pod Ready 等待已有 10 分钟总超时：`clusterapi.go:82,156`。
- 镜像复制主路径 TLS 语义正确，可作为修复基线：`registry.go:439`。
- 多数外部命令使用固定 argv，而非 Shell 字符串：`pkg/executor/exec/exec.go:184`。
- 已定义 `0600` 安全权限常量：`utils/constants.go:121`。

## 未覆盖与开放问题

- 未执行动态测试、race detector、lint 和联网 CVE 查询。
- 约 2.5 万行生成型 `cluster-api.yaml` 仅做规则扫描和关键段核查。
- 外部解压、加解密和 Agent 命令执行实现不在当前仓内。

