---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-002-HTTP-REPO-PREFIX-IGNORED
  title: 二进制下载忽略 httpRepo.prefix 导致路径错误
  status: draft
classification:
  domain: install-deploy
  category: functional
  confidence:
    level: likely
    basis: 事故记录提供了症状和根因描述，但尚未完成代码与版本交叉审核
scope:
  lifecycle:
  - artifact-preparation
  - workload-cluster-install
  components:
  - cluster-api-provider-bke
  - artifact-downloader
  repositories:
  - cluster-api-provider-bke
  versions:
  - gh-2512
  deploymentModes:
  - online
summary: 安装阶段构造 kubelet、containerd 等二进制下载地址时只使用 httpRepo.domain 和 port，并固定拼接 files 层级，导致配置的 httpRepo.prefix 不生效。
symptoms:
- statement: 自定义 HTTP 仓库前缀的环境中，kubelet、containerd 等二进制文件从错误路径下载，安装失败。
  evidenceRefs:
  - source-1
  - source-v2512-27
causes:
- statement: 下载地址构造忽略 httpRepo.prefix，并使用写死的 files 路径层级。
  certainty: reported
  evidenceRefs:
  - source-1
  - source-v2512-27
effects:
- statement: 安装制品无法获取，节点安装或集群部署中断。
  evidenceRefs:
  - source-1
signals:
- type: config
  value: httpRepo.prefix 非空
  description: 实际下载 URL 不包含该 prefix，或仍包含固定 files 层级
detection:
  steps:
  - action: 检查安装配置中的 httpRepo.domain、port 和 prefix。
    expected: 确认 prefix 是否为非空自定义路径。
    evidence: 安装配置
  - action: 对比日志中的实际下载 URL 与配置期望 URL。
    expected: 故障情况下实际 URL 缺少 prefix 或错误包含固定 files 层级。
    evidence: 下载日志或抓包
remediation:
  fixes:
  - 参考修复 PR：https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/314
  riskNotes:
  - 需定义 prefix 的前后斜杠归一化和空 prefix 兼容行为。
verification:
  steps:
  - action: 配置带多级 prefix 的 HTTP 仓库并安装节点。
    expected: 所有二进制 URL 均按 domain、port、prefix 正确拼接。
    evidence: 服务端访问日志与安装日志
  - action: 使用空 prefix 和历史默认仓库回归安装。
    expected: 历史默认路径保持兼容。
    evidence: 安装结果
  regressionAreas:
  - 在线安装
  - 自定义制品仓库
  - URL 路径归一化
provenance:
  sources:
  - id: source-1
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/工行问题26年5月后.csv
    locator:
      row: 6
    digest: sha256:e6e2ea977b2b3ce093968f1eaec182f266ee1600316e41527bb8ceaa2930f8c5
    excerptFields:
      版本号: gh-2512
      问题描述: 下载二进制文件时未使用 httpRepo.prefix
      处理过程: 代码使用写死的 files 层次目录
  - id: source-v2512-27
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv
    locator:
      row: 27
    excerptFields:
      问题: 下载 URL 忽略 httpRepo.prefix 并固定使用 files 层级
      处置: 使用配置 prefix 拼接路径
retrieval:
  keywords:
  - httpRepo.prefix
  - 二进制下载
  - files
  - kubelet
  - containerd
  - 制品仓库
---

# FM-DEPLOY-002-HTTP-REPO-PREFIX-IGNORED：二进制下载忽略 httpRepo.prefix 导致路径错误

## 机制说明

安装阶段构造 kubelet、containerd 等二进制下载地址时只使用 httpRepo.domain 和 port，并固定拼接 files 层级，导致配置的 httpRepo.prefix 不生效。

来源当前给出的根因机制：

- 下载地址构造忽略 httpRepo.prefix，并使用写死的 files 路径层级。（reported）

## 适用与排除分析

- 生命周期：artifact-preparation、workload-cluster-install
- 组件：cluster-api-provider-bke、artifact-downloader
- 部署模式：online
- 版本：gh-2512
- 范围字段来自事故记录和 Issue 的首轮整理；目标任务必须继续核对版本、组件和现场证据。
- 仅有相似关键词、但触发条件或证据不成立时，不得确认命中本 Failure Mode。

## 正反例

- 正例：出现“自定义 HTTP 仓库前缀的环境中，kubelet、containerd 等二进制文件从错误路径下载，安装失败。”，且根因相关的配置、日志、代码或状态证据同时成立。
- 反例：症状相似，但由其他组件、环境依赖或用户配置导致，且本条根因证据不成立。

## 审核问题

- 当前推断的生命周期、组件和版本边界是否准确？
- reported 根因是否已经由目标版本代码或修复 PR 证实？
- detection 与 verification 中的模型建议步骤是否可执行、是否缺少前置条件？
- 需定义 prefix 的前后斜杠归一化和空 prefix 兼容行为。
- 审核通过前保持 draft，只能用于候选召回。

## 来源说明

- 工行问题26年5月后.csv：行 6，用于支持症状、根因或范围判断。

结构化字段保存可检索事实和证据引用；正文只解释机制、边界和待审核问题。



