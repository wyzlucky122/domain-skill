---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-001-KUBELET-PREPULL-BLOCKED
  title: kubelet 启动前预拉镜像被认证依赖阻塞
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
  - cluster-api-provider-bke
  - kubelet
  - image-authentication-plugin
  repositories:
  - cluster-api-provider-bke
  versions:
  - gh-2512
summary: 节点安装流程在启动 kubelet 前同步预拉控制面和 pause 镜像；当镜像认证插件只有在 kubelet 正常后才能工作时，镜像拉取阻塞并导致集群部署失败。
symptoms:
- statement: kubelet 安装阶段因预拉 etcd、Kubernetes 控制面或 pause 镜像失败而阻塞，最终集群部署失败。
  evidenceRefs:
  - source-1
  - source-v2512-28
causes:
- statement: 安装流程在 systemctl start kubelet 前执行同步镜像预拉，而现场镜像认证能力依赖 kubelet 已处于正常状态，形成启动顺序依赖环。
  certainty: reported
  evidenceRefs:
  - source-1
  - source-v2512-28
effects:
- statement: 节点无法完成 kubelet 安装，业务集群部署主流程失败。
  evidenceRefs:
  - source-1
signals:
- type: behavior
  value: kubelet 启动前镜像预拉持续失败或等待
  description: 同时确认镜像认证插件依赖 kubelet 正常运行
detection:
  steps:
  - action: 检查节点安装日志中 kubelet 启动与镜像预拉的先后顺序。
    expected: 预拉发生在 kubelet 启动之前。
    evidence: 安装任务日志与 systemd 状态
  - action: 验证镜像认证插件在 kubelet 未启动时能否提供认证。
    expected: 若不能提供认证，则满足依赖环触发条件。
    evidence: 认证插件日志和镜像拉取结果
remediation:
  fixes:
  - 参考修复 PR：https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/316
  riskNotes:
  - 不能简单跳过所有镜像准备；需审核失败处理、离线制品完整性与后续启动失败语义。
verification:
  steps:
  - action: 在需要 kubelet 才能工作的镜像认证环境中执行节点安装。
    expected: 安装流程不因启动前认证依赖而阻塞。
    evidence: 安装日志、kubelet 状态和集群状态
  - action: 在无需该认证插件的在线与离线环境中回归安装。
    expected: 镜像准备与 kubelet 启动均成功。
    evidence: 镜像、systemd 和集群 Ready 状态
  regressionAreas:
  - 在线镜像拉取
  - 离线制品准备
  - kubelet 安装重试
provenance:
  sources:
  - id: source-1
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/工行问题26年5月后.csv
    locator:
      row: 5
    digest: sha256:1d0d5558c87cabf18d6338abf85dd3ca55afba03bed4a771f41cb7493c7e09c0
    excerptFields:
      版本号: gh-2512
      问题描述: kubelet 启动前预拉镜像，认证插件依赖 kubelet 正常运行，导致安装阻塞
      处理过程: 代码确认 kubelet start 前存在预拉逻辑
  - id: source-v2512-28
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv
    locator:
      row: 28
    excerptFields:
      问题: kubelet 启动前预拉镜像，认证插件依赖 kubelet 正常，导致安装阻塞
      处置: 预拉失败不再阻塞 kubelet 启动
retrieval:
  keywords:
  - kubelet
  - 预拉镜像
  - 镜像认证
  - pause
  - etcd
  - 安装阻塞
---

# FM-DEPLOY-001-KUBELET-PREPULL-BLOCKED：kubelet 启动前预拉镜像被认证依赖阻塞

## 机制说明

节点安装流程在启动 kubelet 前同步预拉控制面和 pause 镜像；当镜像认证插件只有在 kubelet 正常后才能工作时，镜像拉取阻塞并导致集群部署失败。

来源当前给出的根因机制：

- 安装流程在 systemctl start kubelet 前执行同步镜像预拉，而现场镜像认证能力依赖 kubelet 已处于正常状态，形成启动顺序依赖环。（reported）

## 适用与排除分析

- 生命周期：workload-cluster-install
- 组件：cluster-api-provider-bke、kubelet、image-authentication-plugin
- 部署模式：来源未限定
- 版本：gh-2512
- 范围字段来自事故记录和 Issue 的首轮整理；目标任务必须继续核对版本、组件和现场证据。
- 仅有相似关键词、但触发条件或证据不成立时，不得确认命中本 Failure Mode。

## 正反例

- 正例：出现“kubelet 安装阶段因预拉 etcd、Kubernetes 控制面或 pause 镜像失败而阻塞，最终集群部署失败。”，且根因相关的配置、日志、代码或状态证据同时成立。
- 反例：症状相似，但由其他组件、环境依赖或用户配置导致，且本条根因证据不成立。

## 审核问题

- 当前推断的生命周期、组件和版本边界是否准确？
- reported 根因是否已经由目标版本代码或修复 PR 证实？
- detection 与 verification 中的模型建议步骤是否可执行、是否缺少前置条件？
- 不能简单跳过所有镜像准备；需审核失败处理、离线制品完整性与后续启动失败语义。
- 审核通过前保持 draft，只能用于候选召回。

## 来源说明

- 工行问题26年5月后.csv：行 5，用于支持症状、根因或范围判断。

结构化字段保存可检索事实和证据引用；正文只解释机制、边界和待审核问题。



