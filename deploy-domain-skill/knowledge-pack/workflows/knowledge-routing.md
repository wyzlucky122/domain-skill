# 知识路由

先识别任务维度，再按需读取知识，避免一次加载整个 Knowledge Pack。

| 任务或变更 | 必读内容 | 按需内容 |
|---|---|---|
| 代码、Chart、Manifest、脚本评审 | `rules/deployment-review.md` | 匹配组件和生命周期的 Failure Modes |
| Issue 定位与修复 | `workflows/issue-diagnosis.md` | Failure Modes 的 symptoms、signals、remediation、verification |
| 需求、方案、oFEP | `knowledge/domain-model.md` | 生命周期规则、兼容性知识、安装/升级/回滚流程 |
| 编码实现与 CodeCheck | `rules/deployment-review.md` | 相关 Failure Modes 和验证要求 |
| FIT/DFX 用例生成或评审 | `rules/test-coverage.md` | Failure Modes 的触发、检测和验证信息 |
| Issue/PR 创建与维护 | `templates/domain-finding.md` | 变更涉及的规则、Failure Modes 和验证证据 |
| 安装器前端国际化 | `knowledge/domain-model.md` | 安装流程术语、状态、错误提示和离线场景知识 |

## 范围维度

- 生命周期：环境预检、制品准备、引导集群、管理面、业务集群、插件、扩缩容、升级、回滚、卸载。
- 部署模式：在线、离线、增量、全量、高可用、单节点。
- 环境：CPU 架构、操作系统、容器运行时、网络、存储、代理和镜像仓库。
- 制品：Go 代码、前端代码、Shell、Helm、Kubernetes YAML、镜像、二进制包和配置。

若任务信息不足，先从仓库、变更或资料中发现这些维度；只有会实质改变结果且无法发现时才询问用户。
