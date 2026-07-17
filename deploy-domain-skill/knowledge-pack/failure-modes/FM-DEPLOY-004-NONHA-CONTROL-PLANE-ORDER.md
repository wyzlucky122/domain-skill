---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-004-NONHA-CONTROL-PLANE-ORDER
  title: 3 master 非高可用部署的控制面初始化顺序竞争
  status: draft
classification:
  domain: install-deploy
  category: reliability
  confidence:
    level: likely
    basis: 事故记录提供了症状和根因描述，但尚未完成代码与版本交叉审核
scope:
  lifecycle:
  - workload-cluster-install
  components:
  - cluster-api-provider-bke
  - BKECluster
  - cluster-api
  repositories:
  - cluster-api-provider-bke
  - sig-installation
  versions:
  - gh-2512
  deploymentModes:
  - non-high-availability
  - multi-node
  environments:
    topologies:
    - 3 master 非高可用
summary: 3 master 非高可用场景中，控制面 endpoint 选择、master init、master 与 cluster-api 建联及纳管顺序不一致，可能使尚未建联的节点被纳管并导致集群概率部署失败。
symptoms:
- statement: 非 F5 的 3 master 非高可用集群存在概率部署失败。
  evidenceRefs:
  - source-1
  - source-site-nonha
  - source-online-nonha
- statement: 创建 3 master 集群时 master 初始化顺序错误，控制平面访问失败。
  evidenceRefs:
  - source-2
  - source-3
causes:
- statement: BKECluster 选择的控制面 endpoint 与执行 master init 的节点不一致。
  certainty: reported
  evidenceRefs:
  - source-1
- statement: master 与 cluster-api 建联顺序和 cluster-api 纳管 master 的顺序不一致。
  certainty: reported
  evidenceRefs:
  - source-2
  - source-3
effects:
- statement: 控制平面访问失败，集群创建不能完成。
  evidenceRefs:
  - source-1
  - source-3
signals:
- type: behavior
  value: 被纳管 master 尚未与 cluster-api 建联
  description: 同时检查 endpoint 节点与 init 节点是否一致
detection:
  steps:
  - action: 记录 endpoint 选择、master init、节点建联和纳管事件的时间顺序。
    expected: 正常情况下依赖顺序一致且被纳管节点已经建联。
    evidence: 控制器日志、事件与 BKENode 状态
  - action: 多次执行 3 master 非高可用部署。
    expected: 故障具有概率性，需要重复验证竞态。
    evidence: 每次部署的事件时间线
remediation:
  fixes:
  - 参考 PR：https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/285
  - 事故记录称社区主线已合入相关修复，但 gh 分支未合入。
  riskNotes:
  - 当前合并了两个相近顺序机制，审核时可能需要拆分为 endpoint 选择与建联/纳管两个 Failure Mode。
verification:
  steps:
  - action: 连续执行多轮 3 master 非高可用安装并采集时间线。
    expected: 所有轮次 endpoint、init、建联、纳管顺序满足设计约束。
    evidence: 控制器日志、事件和集群 Ready 状态
  - action: 回归 3 master 高可用场景。
    expected: 高可用安装行为不受影响。
    evidence: 集群状态
  regressionAreas:
  - 3 master 非高可用
  - 3 master 高可用
  - 控制面 endpoint 选择
provenance:
  sources:
  - id: source-1
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/工行问题26年5月后.csv
    locator:
      row: 8
    digest: sha256:eb20e93386c05c9134b5a2b43587e81455a156e431e5530d542dae707cd298c3
    excerptFields:
      版本号: gh-2512
      问题描述: 非 F5 的 3master 非高可用集群概率部署失败
      处理过程: endpoint 与 master init 节点不一致
  - id: source-2
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv
    locator:
      row: 3
    digest: sha256:e670436b80b741baf1298f5cc3defa8beffd3c96a584e45ca95d5b615619e702
    excerptFields:
      组件: cluster-api-provider-bke
      问题描述: master 建联顺序与 cluster-api 纳管顺序不一致
      PR: https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/285
  - id: source-3
    type: issue
    path: knowledge-development/raw-sources/issues/sig-installation.json
    locator:
      recordKey: sig-installation#177
    url: https://gitcode.com/openFuyao/sig-installation/issues/177
    digest: sha256:b5ae536cecadb117e9f51fd71e59d82d608dff0d701e0820e4f5652bfde7cbfd
    excerptFields:
      title: 【自动化测试用例】安装部署自动化测试用例发现问题
      detail: 创建3master集群时master初始化顺序错误，导致控制平面访问失败
  - id: source-site-nonha
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
    locator:
      row: 12
      section: 6.25号现场支撑问题记录
    excerptFields:
      问题: 3 master 非高可用集群部署失败
      边界: 主线修复未合入工行分支
  - id: source-online-nonha
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
    locator:
      row: 4
      section: 现网问题记录表
    excerptFields:
      现象: endpoint 选择三台 master 之一时概率部署失败
      根因: 随机启动的 master 不是 endpoint 节点
retrieval:
  keywords:
  - 3master
  - 非高可用
  - endpoint
  - master init
  - cluster-api
  - 纳管顺序
  - 概率失败
---

# FM-DEPLOY-004-NONHA-CONTROL-PLANE-ORDER：3 master 非高可用部署的控制面初始化顺序竞争

## 机制说明

3 master 非高可用场景中，控制面 endpoint 选择、master init、master 与 cluster-api 建联及纳管顺序不一致，可能使尚未建联的节点被纳管并导致集群概率部署失败。

来源当前给出的根因机制：

- BKECluster 选择的控制面 endpoint 与执行 master init 的节点不一致。（reported）
- master 与 cluster-api 建联顺序和 cluster-api 纳管 master 的顺序不一致。（reported）

## 适用与排除分析

- 生命周期：workload-cluster-install
- 组件：cluster-api-provider-bke、BKECluster、cluster-api
- 部署模式：non-high-availability、multi-node
- 版本：gh-2512
- 范围字段来自事故记录和 Issue 的首轮整理；目标任务必须继续核对版本、组件和现场证据。
- 仅有相似关键词、但触发条件或证据不成立时，不得确认命中本 Failure Mode。

## 正反例

- 正例：出现“非 F5 的 3 master 非高可用集群存在概率部署失败。”，且根因相关的配置、日志、代码或状态证据同时成立。
- 反例：症状相似，但由其他组件、环境依赖或用户配置导致，且本条根因证据不成立。

## 审核问题

- 当前推断的生命周期、组件和版本边界是否准确？
- reported 根因是否已经由目标版本代码或修复 PR 证实？
- detection 与 verification 中的模型建议步骤是否可执行、是否缺少前置条件？
- 当前合并了两个相近顺序机制，审核时可能需要拆分为 endpoint 选择与建联/纳管两个 Failure Mode。
- 审核通过前保持 draft，只能用于候选召回。

## 来源说明

- 工行问题26年5月后.csv：行 8，用于支持症状、根因或范围判断。
- 相比2512版本问题记录.csv：行 3，用于支持症状、根因或范围判断。
- sig-installation.json：sig-installation#177，用于支持症状、根因或范围判断。

结构化字段保存可检索事实和证据引用；正文只解释机制、边界和待审核问题。

