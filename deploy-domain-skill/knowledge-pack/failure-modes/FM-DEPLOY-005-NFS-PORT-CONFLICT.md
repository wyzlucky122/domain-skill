---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-005-NFS-PORT-CONFLICT
  title: 既有 NFS 服务占用 2049 端口阻断 bke init
  status: draft
classification:
  domain: install-deploy
  category: environment
  confidence:
    level: likely
    basis: 事故记录提供了症状和根因描述，但尚未完成代码与版本交叉审核
scope:
  lifecycle:
  - precheck
  - bootstrap
  components:
  - bkeadm
  - nfs
  repositories:
  - env-check
  versions:
  - v26.03
  environments:
    networking:
    - TCP/UDP port 2049
    storage:
    - NFS
summary: bke init 计划创建 NFS 服务并检查 2049 端口；当目标环境已有 NFS 服务占用该端口时，校验失败并停止安装。
symptoms:
- statement: 执行 bke init 报错“Validation failure, The port is already in use 2049”。
  evidenceRefs:
  - source-1
  - source-online-57
causes:
- statement: 环境中已有 NFS 服务占用 2049 端口，而 bke init 仍计划创建自己的 NFS 服务并将端口占用视为阻断条件。
  certainty: reported
  evidenceRefs:
  - source-1
  - source-online-57
effects:
- statement: 引导节点初始化在前置校验阶段停止。
  evidenceRefs:
  - source-1
signals:
- type: command-output
  value: The port is already in use 2049
  description: 结合 ss/lsof 确认端口由既有 NFS 服务占用
detection:
  steps:
  - action: 执行端口占用检查并确认 2049 的监听进程。
    expected: 能定位到既有 NFS 服务或其他占用者。
    evidence: ss、lsof 或 rpcinfo 输出
  - action: 确认当前安装方案是否需要由 bke init 创建 NFS 服务。
    expected: 区分可复用既有 NFS 与必须使用内置 NFS 的场景。
    evidence: 安装配置和产品规格
remediation:
  workarounds:
  - 经方案确认后，释放 2049 端口或临时禁用 bke init 的内置 NFS 流程。
  fixes:
  - 在前置校验中识别端口占用者，并为既有 NFS、内置 NFS 或端口冲突提供明确分支与提示。
  riskNotes:
  - 不得在未确认业务依赖时直接停止或删除现有 NFS 服务。
verification:
  steps:
  - action: 在 2049 已被 NFS 占用的环境执行预检。
    expected: 工具给出明确、可操作且符合产品规格的结果。
    evidence: 预检输出
  - action: 在端口空闲环境执行 bke init。
    expected: 内置 NFS 和后续安装正常。
    evidence: 服务状态和安装结果
  regressionAreas:
  - 环境预检
  - bke init
  - NFS 依赖
provenance:
  sources:
  - id: source-1
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/网上问题.csv
    locator:
      row: 4
    digest: sha256:fbc9fb9e231a6dbf250a9f3d8dfab6eabbf033ff40302b19cfceb3704594fdbf
    excerptFields:
      版本: v26.03
      问题: bke init 报 2049 端口已占用
      根因: 环境已有 NFS 服务占用 2049
      改进措施: 增加前置校验；跟踪 env-check#11
  - id: source-online-57
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/网上问题.csv
    locator:
      row: 57
    excerptFields:
      问题: 2049 端口被占用导致安装预检失败
      处置: 在预检工具中增加端口检查
retrieval:
  keywords:
  - bke init
  - NFS
  - '2049'
  - 端口占用
  - Validation failure
  - 前置校验
---

# FM-DEPLOY-005-NFS-PORT-CONFLICT：既有 NFS 服务占用 2049 端口阻断 bke init

## 机制说明

bke init 计划创建 NFS 服务并检查 2049 端口；当目标环境已有 NFS 服务占用该端口时，校验失败并停止安装。

来源当前给出的根因机制：

- 环境中已有 NFS 服务占用 2049 端口，而 bke init 仍计划创建自己的 NFS 服务并将端口占用视为阻断条件。（reported）

## 适用与排除分析

- 生命周期：precheck、bootstrap
- 组件：bkeadm、nfs
- 部署模式：来源未限定
- 版本：v26.03
- 范围字段来自事故记录和 Issue 的首轮整理；目标任务必须继续核对版本、组件和现场证据。
- 仅有相似关键词、但触发条件或证据不成立时，不得确认命中本 Failure Mode。

## 正反例

- 正例：出现“执行 bke init 报错“Validation failure, The port is already in use 2049”。”，且根因相关的配置、日志、代码或状态证据同时成立。
- 反例：症状相似，但由其他组件、环境依赖或用户配置导致，且本条根因证据不成立。

## 审核问题

- 当前推断的生命周期、组件和版本边界是否准确？
- reported 根因是否已经由目标版本代码或修复 PR 证实？
- detection 与 verification 中的模型建议步骤是否可执行、是否缺少前置条件？
- 不得在未确认业务依赖时直接停止或删除现有 NFS 服务。
- 审核通过前保持 draft，只能用于候选召回。

## 来源说明

- 网上问题.csv：行 4，用于支持症状、根因或范围判断。

结构化字段保存可检索事实和证据引用；正文只解释机制、边界和待审核问题。



