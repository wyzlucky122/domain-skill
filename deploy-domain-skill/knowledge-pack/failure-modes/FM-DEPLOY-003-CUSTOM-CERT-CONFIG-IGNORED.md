---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-003-CUSTOM-CERT-CONFIG-IGNORED
  title: 自定义证书配置因空证书列表未生效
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
  - EnsureCerts
  repositories:
  - cluster-api-provider-bke
  versions:
  - gh-2512
  environments:
    operatingSystems:
    - openEuler 22.03
summary: 集群使用自定义证书签发配置时，EnsureCerts 阶段导入配置的证书列表为空，导致最终生成的证书仍未采用用户配置。
symptoms:
- statement: 提交自定义 Kubernetes 集群证书配置后完成部署，生成证书未体现自定义签发策略。
  evidenceRefs:
  - source-1
  - source-2
  - source-v2512-17
  - source-site-cert-file
causes:
- statement: EnsureCerts 导入自定义证书配置时 pkiCerts 证书列表为 nil，配置未进入后续证书生成流程。
  certainty: reported
  evidenceRefs:
  - source-1
  - source-v2512-17
effects:
- statement: 生成证书与用户提交的自定义签发配置不一致。
  evidenceRefs:
  - source-1
  - source-2
signals:
- type: config
  value: pkiCerts=nil
  description: 导入自定义证书配置后证书列表仍为空
detection:
  steps:
  - action: 保存用户提交的自定义证书配置并检查 EnsureCerts 阶段输入。
    expected: 配置输入存在且字段值可读取。
    evidence: 任务配置和调谐日志
  - action: 对比生成证书的 issuer、有效期、SAN 等属性与自定义配置。
    expected: 故障情况下属性未按自定义配置生成。
    evidence: openssl 或证书解析结果
remediation:
  fixes:
  - 确保 EnsureCerts 将已提供的自定义证书配置解析并填充到后续证书生成输入；配置预期存在但列表为空时必须明确失败，不能静默回退默认值。
  riskNotes:
  - 先确认 cert_config 目录和证书文件已由上游流程正确交付；输入文件缺失与 pkiCerts 解析为空是不同故障机制。
  - 修复必须覆盖首次安装、安装重试、已有证书和证书轮换语义。
verification:
  steps:
  - action: 使用可辨识的自定义证书参数部署新集群。
    expected: 生成证书属性与配置一致。
    evidence: 证书解析结果
  - action: 不提供自定义配置时回归默认签发。
    expected: 默认配置行为保持不变。
    evidence: 证书解析结果
  regressionAreas:
  - 首次安装
  - 安装重试
  - 证书轮换
  - 默认配置
exclusions:
- statement: 如果预期的 cert_config 目录或证书文件根本没有被外部 Ansible 流程放入引导节点，应先归因于上游制品交付或脚本缺失，不能直接确认 EnsureCerts 的 pkiCerts 空列表机制。
  evidenceRefs:
  - source-site-cert-file
provenance:
  sources:
  - id: source-1
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/工行问题26年5月后.csv
    locator:
      row: 7
    digest: sha256:e63e383bb3c5359fb98cfff858af5276adc14a845d1aefad424658e15b183ca0
    excerptFields:
      版本号: gh-2512
      问题描述: 自定义 K8s 集群证书签发策略未生效
      处理过程: EnsureCerts 导入配置时 pkiCerts 为 nil
  - id: source-2
    type: issue
    path: knowledge-development/raw-sources/issues/cluster-api-provider-bke.json
    locator:
      recordKey: cluster-api-provider-bke#66
    url: https://gitcode.com/openFuyao/cluster-api-provider-bke/issues/66
    digest: sha256:971f9465c96b152bf538788d27904c2160bfa4cd8ffde7a59300b0e2cdaa5667
    excerptFields:
      title: 【自提】自定义证书配置，未生效
      environment: openEuler 22.03
      expected: 配置生效
      actual: 配置未生效
  - id: source-v2512-17
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv
    locator:
      row: 17
    excerptFields:
      问题: 自定义证书配置未生效，仍使用默认配置
      处置: '关联 cluster-api-provider-bke PR #306'
  - id: source-site-cert-file
    type: incident-report
    path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
    locator:
      row: 15
      section: 6.25号现场支撑问题记录
    excerptFields:
      现象: 自定义证书配置未生效
      排除证据: /etc/openFuyao/certs/cert_config 不存在，外部 Ansible 脚本未放置证书文件
retrieval:
  keywords:
  - 自定义证书
  - EnsureCerts
  - pkiCerts
  - 证书签发
  - 配置不生效
---

# FM-DEPLOY-003-CUSTOM-CERT-CONFIG-IGNORED：自定义证书配置因空证书列表未生效

## 机制说明

集群使用自定义证书签发配置时，EnsureCerts 阶段导入配置的证书列表为空，导致最终生成的证书仍未采用用户配置。

来源当前给出的根因机制：

- EnsureCerts 导入自定义证书配置时 pkiCerts 证书列表为 nil，配置未进入后续证书生成流程。（reported）

## 适用与排除分析

- 生命周期：workload-cluster-install
- 组件：cluster-api-provider-bke、EnsureCerts
- 部署模式：来源未限定
- 版本：gh-2512
- 范围字段来自事故记录和 Issue 的首轮整理；目标任务必须继续核对版本、组件和现场证据。
- 仅有相似关键词、但触发条件或证据不成立时，不得确认命中本 Failure Mode。
- 新增现场记录说明，同一症状也可能由外部脚本没有放置证书文件引起；必须先确认输入文件实际存在，再判断 EnsureCerts 内部机制。

## 正反例

- 正例：出现“提交自定义 Kubernetes 集群证书配置后完成部署，生成证书未体现自定义签发策略。”，且根因相关的配置、日志、代码或状态证据同时成立。
- 反例：症状相似，但由其他组件、环境依赖或用户配置导致，且本条根因证据不成立。

## 审核问题

- 当前推断的生命周期、组件和版本边界是否准确？
- reported 根因是否已经由目标版本代码或修复 PR 证实？
- detection 与 verification 中的模型建议步骤是否可执行、是否缺少前置条件？
- 修复需覆盖首次安装、重试、已有证书和证书轮换语义。
- 审核通过前保持 draft，只能用于候选召回。

## 来源说明

- 工行问题26年5月后.csv：行 7，用于支持症状、根因或范围判断。
- cluster-api-provider-bke.json：cluster-api-provider-bke#66，用于支持症状、根因或范围判断。

结构化字段保存可检索事实和证据引用；正文只解释机制、边界和待审核问题。

