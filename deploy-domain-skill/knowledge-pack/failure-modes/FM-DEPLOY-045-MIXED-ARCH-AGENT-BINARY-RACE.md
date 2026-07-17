---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-045-MIXED-ARCH-AGENT-BINARY-RACE
  title: 多架构并发推送共享文件列表导致 agent 架构错配
  status: draft
classification:
  domain: install-deploy
  category: reliability
  confidence:
    level: likely
    basis: 问题合入记录给出了竞态位置、触发条件和修复方向，仍需结合 PR 与并发测试审核
scope:
  lifecycle: [workload-cluster-install, scale-out]
  components: [cluster-api-provider-bke, bkeagent]
  environments:
    architectures: [amd64, arm64]
summary: 多架构节点并发推送 bkeagent 时，命令对象浅拷贝使 goroutine 共享 FileUp 切片，节点可能收到其他架构的二进制并导致集群创建失败。
symptoms:
  - statement: 多架构集群创建过程中，节点概率收到错误架构的 bkeagent 并安装失败
    evidenceRefs: [source-mixed-arch]
causes:
  - statement: multiCli.Run 浅拷贝命令对象，多个 goroutine 并发修改共享 FileUp 切片中的架构特定文件。
    certainty: reported
    evidenceRefs: [source-mixed-arch]
signals:
  - type: "behavior"
    value: "ARM 与 AMD 节点并发推送时，目标节点收到的 bkeagent 文件架构或摘要与节点不匹配"
detection:
  steps:
    - action: "记录每个节点探测架构、选定源文件、上传文件摘要和远端 file/启动结果，并提高并发复现。"
      expected: "故障成立时不同 goroutine 的 FileUp 内容交叉，节点收到其他架构二进制。"
      evidence: "架构探测、文件摘要、上传日志、file 输出和竞态检测"
remediation:
  fixes:
    - "为每个并发任务深拷贝命令对象及 FileUp 等可变字段，禁止 goroutine 共享架构特定上传列表。"
  riskNotes:
    - "只复制顶层结构仍可能共享嵌套切片，应通过 race detector 和混合架构测试确认。"
verification:
  steps:
    - action: "并发安装包含多台 amd64 与 arm64 节点的集群并重复运行。"
      expected: "每个节点始终收到自身架构 agent，摘要正确，竞态检测无共享写。"
      evidence: "文件摘要、agent 启动状态和 race detector 结果"
provenance:
  sources:
    - id: source-mixed-arch
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator:
        row: 2
        section: 工行2512版本问题合入记录
      url: https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/320
      excerptFields:
        问题: 创建多架构集群时 bkeagent 架构概率错误
        根因: 浅拷贝导致并发 goroutine 共享 FileUp 切片
retrieval:
  keywords: [多架构, bkeagent, FileUp, 浅拷贝, 并发竞态, amd64, arm64]
---

# FM-DEPLOY-045：多架构并发推送共享文件列表导致 agent 架构错配

## 机制说明

架构相关文件必须按节点隔离构造。若并发任务共享可变的上传列表，一个节点追加的二进制可能覆盖或混入另一个节点的列表。

## 适用与排除分析

只适用于同一批任务包含不同 CPU 架构且并发推送 agent 的场景。单架构集群或每个任务使用独立深拷贝对象时应排除。

## 审核问题

- 修复是否对所有嵌套可变字段完成深拷贝？
- 是否有混合架构并发回归测试和竞态检测结果？
