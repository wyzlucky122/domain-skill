---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-007-PING-SLICE-MUTATION-PANIC
  title: ping 等待循环修改切片导致控制器 panic
  status: draft
classification:
  domain: install-deploy
  category: reliability
  confidence:
    level: likely
    basis: 事故记录提供了症状和根因描述，但尚未完成代码与版本交叉审核
scope:
  lifecycle:
  - operations
  - scale-out
  components:
  - bke-controller-manager
  - cluster-api-provider-bke
  repositories:
  - cluster-api-provider-bke
  versions:
  - k8s-1.28.8-rc3
  deploymentModes:
  - offline
  - high-availability
  - multi-node
  environments:
    topologies:
    - 3 master + 64 worker
summary: 控制器执行节点 ping 等待时在循环中删除切片元素，继续使用旧索引后触发 slice bounds out of range panic，使 bke-controller-manager Pod 频繁重启。
symptoms:
- statement: 'bke-controller-manager Pod 频繁重启，日志出现 panic: slice bounds out of range [4:2]。'
  evidenceRefs:
  - source-1
causes:
- statement: waitCommandComplete 在遍历循环中修改并缩短切片，后续索引访问越界。
  certainty: reported
  evidenceRefs:
  - source-1
effects:
- statement: 控制器重启并中断正在进行的节点操作。
  evidenceRefs:
  - source-1
signals:
- type: log
  value: slice bounds out of range [4:2]
  description: 堆栈指向 waitCommandComplete 或 ping 命令等待逻辑
detection:
  steps:
  - action: 获取控制器上一次崩溃日志和 panic 堆栈。
    expected: 堆栈指向 waitCommandComplete 的切片访问。
    evidence: kubectl logs --previous
  - action: 检查循环内是否删除当前切片元素并继续使用原索引。
    expected: 确认存在遍历期间修改切片的代码路径。
    evidence: 源代码
remediation:
  fixes:
  - 参考修复 PR：https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/198
  riskNotes:
  - 修复需覆盖多个命令以不同完成顺序返回以及并发状态变化。
verification:
  steps:
  - action: 构造多个 ping 命令乱序完成和失败的场景。
    expected: 等待逻辑不 panic，所有结果均被正确处理。
    evidence: 单元测试和控制器日志
  - action: 执行多节点扩容或节点操作压力回归。
    expected: 控制器不发生 CrashLoopBackOff。
    evidence: Pod 重启次数和任务结果
  regressionAreas:
  - 节点批量操作
  - 扩容
  - 命令等待与超时
provenance:
  sources:
  - id: source-1
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/网上问题.csv
    locator:
      row: 8
    digest: sha256:9c25676ccbe7082725076fb3a545c637a3980bb2d0fc4ae689433bf3a517f1e0
    excerptFields:
      版本: k8s-1.28.8-rc3 离线安装包
      问题: bke-controller-manager Pod 频繁重启
      根因: ping 等待循环修改切片导致索引越界
      panic: slice bounds out of range [4:2]
retrieval:
  keywords:
  - waitCommandComplete
  - slice bounds out of range
  - panic
  - ping
  - 控制器重启
---

# FM-DEPLOY-007-PING-SLICE-MUTATION-PANIC：ping 等待循环修改切片导致控制器 panic

## 机制说明

控制器执行节点 ping 等待时在循环中删除切片元素，继续使用旧索引后触发 slice bounds out of range panic，使 bke-controller-manager Pod 频繁重启。

来源当前给出的根因机制：

- waitCommandComplete 在遍历循环中修改并缩短切片，后续索引访问越界。（reported）

## 适用与排除分析

- 生命周期：operations、scale-out
- 组件：bke-controller-manager、cluster-api-provider-bke
- 部署模式：offline、high-availability、multi-node
- 版本：k8s-1.28.8-rc3
- 范围字段来自事故记录和 Issue 的首轮整理；目标任务必须继续核对版本、组件和现场证据。
- 仅有相似关键词、但触发条件或证据不成立时，不得确认命中本 Failure Mode。

## 正反例

- 正例：出现“bke-controller-manager Pod 频繁重启，日志出现 panic: slice bounds out of range [4:2]。”，且根因相关的配置、日志、代码或状态证据同时成立。
- 反例：症状相似，但由其他组件、环境依赖或用户配置导致，且本条根因证据不成立。

## 审核问题

- 当前推断的生命周期、组件和版本边界是否准确？
- reported 根因是否已经由目标版本代码或修复 PR 证实？
- detection 与 verification 中的模型建议步骤是否可执行、是否缺少前置条件？
- 修复需覆盖多个命令以不同完成顺序返回以及并发状态变化。
- 审核通过前保持 draft，只能用于候选召回。

## 来源说明

- 网上问题.csv：行 8，用于支持症状、根因或范围判断。

结构化字段保存可检索事实和证据引用；正文只解释机制、边界和待审核问题。


