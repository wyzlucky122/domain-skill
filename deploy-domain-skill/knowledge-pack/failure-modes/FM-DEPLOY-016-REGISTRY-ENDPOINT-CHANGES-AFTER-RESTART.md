---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-016-REGISTRY-ENDPOINT-CHANGES-AFTER-RESTART"
  title: "引导节点重启后 Registry 地址变化导致镜像拉取失败"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "reliability"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "bootstrap"
    - "operations"
  components:
    - "registry"
    - "k3s"
    - "nerdctl"
  deploymentModes:
    - "offline"
  versions:
    - "v25.09"
summary: "离线引导节点重启后，registry 获得新的动态地址，但 k3s 内的域名映射仍保存旧地址，Pod 无法从镜像仓拉取镜像。"
symptoms:
  -
    statement: "引导节点重启后 k3s Pod 无法拉取镜像"
    evidenceRefs:
      - "source-48"
signals:
  - type: "config"
    value: "registry 当前 IP 与 k3s 或 hosts 中保存的镜像仓映射不一致"
detection:
  steps:
    - action: "在引导节点重启前后对比 registry 地址、域名解析结果和 k3s 使用的 hosts/registry 配置。"
      expected: "故障成立时 registry 获得新地址，但集群仍解析到旧地址。"
      evidence: "容器地址、hosts/registry 配置、DNS 结果和拉取日志"
remediation:
  workarounds:
    - "在确认新地址后更新错误映射并重新拉取镜像。"
  fixes:
    - "为 registry 配置稳定地址，或建立能够在地址变化时同步更新消费者配置的机制。"
  riskNotes:
    - "手工 hosts 修改容易在下次重启再次失效，应优先使用稳定服务发现。"
verification:
  steps:
    - action: "重启引导节点和 registry 后重新解析仓库域名并拉取测试镜像。"
      expected: "重启前后仓库入口保持可用，k3s Pod 能正常拉取镜像。"
      evidence: "解析结果、镜像拉取结果和 Pod 状态"
provenance:
  sources:
    -
      id: "source-48"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 48
      excerptFields:
        问题: "引导节点重启后 k3s Pod 无法拉取镜像"
        根因: "registry IP 变化但 k3s 仍使用旧 IP"
        处置: "历史整改为给 registry 固定 IP"
retrieval:
  keywords:
    - "registry"
    - "动态IP"
    - "/etc/hosts"
    - "镜像拉取"
causes:
  -
    statement: "registry 使用非固定 IP，重启后地址变化而历史 hosts 映射未更新。"
    certainty: "reported"
    evidenceRefs:
      - "source-48"
---

# FM-DEPLOY-016-REGISTRY-ENDPOINT-CHANGES-AFTER-RESTART：引导节点重启后 Registry 地址变化导致镜像拉取失败

## 机制说明

离线引导节点重启后，registry 获得新的动态地址，但 k3s 内的域名映射仍保存旧地址，Pod 无法从镜像仓拉取镜像。

- registry 使用非固定 IP，重启后地址变化而历史 hosts 映射未更新。

## 适用与排除分析

当前范围来自事故记录。使用时必须核对目标版本、组件、部署模式和现场证据；只有症状相似而根因证据不成立时，不得确认命中。

## 正反例

- 正例：来源症状与根因相关的日志、配置、状态或代码证据同时成立。
- 反例：相似症状由其他环境依赖、组件或操作引起。

## 审核问题

- 根因是否已由目标版本代码或修复 PR 证实？
- 是否需要补充检测、修复和验证步骤后再晋级？
- 多来源条目是否属于同一故障机制？

## 来源说明

- 网上问题.csv 物理行 48
