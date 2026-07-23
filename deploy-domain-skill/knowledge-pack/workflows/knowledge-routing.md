# 知识路由

先识别任务维度，再按需读取知识，避免一次加载整个 Knowledge Pack。

| 任务或变更 | 必读内容 | 按需内容 |
|---|---|---|
| 代码、Chart、Manifest、脚本评审 | `rules/deployment-review.md` | 按 `workflows/failure-mode-graph-recall.md` 召回关联 FM；涉及产品契约时查询 `references/docs-index.yaml` |
| 整个代码仓或源码快照审计 | `knowledge/openfuyao-architecture-baseline.md`、`rules/deployment-review.md` | 按 `workflows/failure-mode-graph-recall.md` 形成直接与一跳 FM Bundle |
| Issue 定位与修复 | `workflows/issue-diagnosis.md` | 按 `workflows/failure-mode-graph-recall.md` 扩展相邻 FM，再读取 symptoms、signals、remediation、verification |
| 需求、方案、oFEP | `knowledge/domain-model.md` | 生命周期规则、兼容性知识、安装/升级/回滚流程 |
| 编码实现与 CodeCheck | `rules/deployment-review.md` | 相关 Failure Modes 和验证要求 |
| FIT/DFX 用例生成或评审 | `rules/test-coverage.md` | 图谱召回 Bundle 中 Failure Modes 的触发、检测和验证信息 |
| Issue/PR 创建与维护 | `templates/domain-finding.md` | 变更涉及的规则、Failure Modes 和验证证据 |
| 安装器前端国际化 | `knowledge/domain-model.md` | 安装流程术语、状态、错误提示和离线场景知识 |
| API 路径、参数和响应结构 | `references/docs-index.yaml` 中的 `api-contract` 路由 | 命中的 `api-reference` 原文及目标版本代码 |
| CR、仓库、证书、二进制和 addon 配置 | `references/docs-index.yaml` 中的 `configuration` 路由 | 命中的配置指南、相关 Rules 和 Failure Modes |
| 安装、初始化、卸载和环境检查 | `references/docs-index.yaml` 中的 `installation` 路由 | 命中的安装指南、命令参考、前置检查和完整性校验资料 |
| 创建、扩缩容、删除、增量部署和升级 | `references/docs-index.yaml` 中的 `lifecycle` 路由 | 命中的生命周期或升级指南；必须匹配版本范围 |
| 文档中已知问题和部署故障定位 | `references/docs-index.yaml` 中的 `diagnosis` 路由 | 命中的 FAQ 或诊断指南，并与 Failure Modes 交叉验证 |

## Failure Mode 图谱加载方法

需要利用历史故障经验时，读取 `workflows/failure-mode-graph-recall.md`，并使用 `references/failure-mode-graph.yaml` 完成直接召回和一跳扩展。不要默认读取整个图谱或全部 FM；优先通过仓库、组件、生命周期、部署模式和版本索引定位候选。

## References 加载方法

1. 先从仓库、变更或任务中提取组件名、资源 Kind、API 路径、配置字段、命令、版本和生命周期。
2. 使用这些词搜索 `references/docs-index.yaml` 的 `topics`、`useFor`、`documentType`、`title` 和 `path`，不默认加载全部原文。
3. 根据命中条目的 `path`，从索引声明的 `source.localRoot` 读取原始文件。
4. 检查 `versionScope`；为 `unspecified` 或与目标版本不一致时，只能作为候选依据。
5. 涉及 `operationalRisk: high` 的资料时，必须读取 `riskNote` 以及原文的前提条件、限制和验证内容。
6. 输出结论时引用命中文档的 `id`、`path` 和适用版本；未命中时记录检索词和资料覆盖缺口。

## 范围维度

- 生命周期：环境预检、制品准备、引导集群、管理面、业务集群、插件、扩缩容、升级、回滚、卸载。
- 部署模式：在线、离线、增量、全量、高可用、单节点。
- 环境：CPU 架构、操作系统、容器运行时、网络、存储、代理和镜像仓库。
- 制品：Go 代码、前端代码、Shell、Helm、Kubernetes YAML、镜像、二进制包和配置。

若任务信息不足，先从仓库、变更或资料中发现这些维度；只有会实质改变结果且无法发现时才询问用户。
