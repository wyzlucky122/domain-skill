---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-008-KUBELET-FAILURE-STATE-STUCK
  title: kubelet 启动失败未传播导致集群长期停留 MasterInit
  status: draft
classification:
  domain: install-deploy
  category: functional
  confidence:
    level: likely
    basis: 事故记录提供了症状和根因描述，但尚未完成代码与版本交叉审核
scope:
  lifecycle:
  - workload-cluster-install
  components:
  - kubelet
  - cluster-api-provider-bke
  - bootstrap-command
  repositories:
  - cluster-api-provider-bke
  environments:
    operatingSystems:
    - openEuler 22.03
    architectures:
    - amd64
summary: kubelet 系统服务启动失败时，引导节点下发的 bootstrap 命令仍被判定成功，控制器无法获取 kubelet 状态，集群长期停留在 MasterInit/Initializing 而不是进入失败状态。
symptoms:
- statement: kubelet 部署失败后集群持续卡在部署阶段，没有明确失败反馈。
  evidenceRefs:
  - source-1
- statement: 模拟 kubelet 启动参数异常后，集群长期处于 MasterInit 的 Initializing 状态。
  evidenceRefs:
  - source-2
causes:
- statement: bootstrap 命令未将 kubelet 启动失败正确传播为任务失败，后续状态获取不到但状态机没有转入 InitializationFailed。
  certainty: reported
  evidenceRefs:
  - source-1
  - source-2
effects:
- statement: 安装任务无进展且无明确终态，需要人工诊断。
  evidenceRefs:
  - source-1
  - source-2
signals:
- type: status
  value: MasterInit/Initializing 长时间不变化
  description: 同时确认节点 kubelet systemd 服务启动失败
detection:
  steps:
  - action: 检查集群、BKECluster/BKENode 和安装任务状态。
    expected: 状态长期为 MasterInit/Initializing。
    evidence: CR 状态和事件
  - action: 检查 kubelet systemd 状态及 bootstrap 命令结果。
    expected: kubelet 启动失败，但 bootstrap 结果被记录为成功或未传播失败。
    evidence: journal、任务日志和命令状态
remediation:
  fixes:
  - 参考修复 PR：https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/271
  riskNotes:
  - 失败传播必须保持重试语义，避免瞬时状态获取失败被错误判为永久失败。
verification:
  steps:
  - action: 注入无效 kubelet 启动参数并执行安装。
    expected: 任务在限定时间内进入 InitializationFailed，并保留 kubelet 失败证据。
    evidence: CR 状态、事件和节点日志
  - action: 修复参数后执行支持的重试或恢复流程。
    expected: 状态机可从失败状态按设计恢复。
    evidence: 状态迁移与最终 Ready
  regressionAreas:
  - bootstrap 命令结果
  - 状态机超时
  - 安装重试
provenance:
  sources:
  - id: source-1
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv
    locator:
      row: 10
    digest: sha256:df816d01b115fb70507148b7b24f9ce25d48787f1a33e8b73589366a6be513ec
    excerptFields:
      组件: cluster-api-provider-bke
      问题描述: kubelet 部署失败时状态获取不到，集群持续卡在部署阶段
      PR: https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/271
  - id: source-2
    type: issue
    path: knowledge-development/raw-sources/issues/cluster-api-provider-bke.json
    locator:
      recordKey: cluster-api-provider-bke#59
    url: https://gitcode.com/openFuyao/cluster-api-provider-bke/issues/59
    digest: sha256:e6dc941a5a4d7440bcf57ce6fdb4d753209214d213a01f68f92bb6cd5753197c
    excerptFields:
      title: 模拟 kubelet 启动失败后集群一直在 masterinit 阶段
      expected: InitializationFailed
      actual: Initializing
retrieval:
  keywords:
  - kubelet 启动失败
  - MasterInit
  - Initializing
  - InitializationFailed
  - 状态卡住
---

# FM-DEPLOY-008-KUBELET-FAILURE-STATE-STUCK：kubelet 启动失败未传播导致集群长期停留 MasterInit

## 机制说明

kubelet 系统服务启动失败时，引导节点下发的 bootstrap 命令仍被判定成功，控制器无法获取 kubelet 状态，集群长期停留在 MasterInit/Initializing 而不是进入失败状态。

来源当前给出的根因机制：

- bootstrap 命令未将 kubelet 启动失败正确传播为任务失败，后续状态获取不到但状态机没有转入 InitializationFailed。（reported）

## 适用与排除分析

- 生命周期：workload-cluster-install
- 组件：kubelet、cluster-api-provider-bke、bootstrap-command
- 部署模式：来源未限定
- 版本：来源未限定
- 范围字段来自事故记录和 Issue 的首轮整理；目标任务必须继续核对版本、组件和现场证据。
- 仅有相似关键词、但触发条件或证据不成立时，不得确认命中本 Failure Mode。

## 正反例

- 正例：出现“kubelet 部署失败后集群持续卡在部署阶段，没有明确失败反馈。”，且根因相关的配置、日志、代码或状态证据同时成立。
- 反例：症状相似，但由其他组件、环境依赖或用户配置导致，且本条根因证据不成立。

## 审核问题

- 当前推断的生命周期、组件和版本边界是否准确？
- reported 根因是否已经由目标版本代码或修复 PR 证实？
- detection 与 verification 中的模型建议步骤是否可执行、是否缺少前置条件？
- 失败传播必须保持重试语义，避免瞬时状态获取失败被错误判为永久失败。
- 审核通过前保持 draft，只能用于候选召回。

## 来源说明

- 相比2512版本问题记录.csv：行 10，用于支持症状、根因或范围判断。
- cluster-api-provider-bke.json：cluster-api-provider-bke#59，用于支持症状、根因或范围判断。

结构化字段保存可检索事实和证据引用；正文只解释机制、边界和待审核问题。


