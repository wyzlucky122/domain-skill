---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-019-PRIVATE-REGISTRY-AUTH-CONFIG-MISSING"
  title: "私有仓认证目录缺失导致管理集群组件镜像拉取失败"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "usage"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "management-plane-install"
  components:
    - "containerd"
    - "cluster-api"
    - "private-registry"
  deploymentModes:
    - "offline"
  versions:
    - "1021"
summary: "管理集群安装过程中，containerd 缺少 certs.d 私有仓配置，cluster-api 组件镜像认证失败并卡住安装。"
symptoms:
  -
    statement: "管理集群安装卡住，cluster-api 组件未全部启动"
    evidenceRefs:
      - "source-72"
      - "source-private-pause"
signals:
  - type: "config"
    value: "/etc/containerd 缺少私有仓 certs.d 配置，组件镜像出现认证失败"
detection:
  steps:
    - action: "检查 containerd 与 kubelet 实际使用的仓库配置、证书和认证文件，并对每个发行镜像执行拉取验证。"
      expected: "故障成立时私有镜像认证失败，且目标仓库缺少对应 certs.d/hosts.toml 或信任配置。"
      evidence: "仓库配置、证书、镜像拉取日志和 Pod 事件"
remediation:
  fixes:
    - "创建管理集群前生成并校验 containerd 与 kubelet 所需的私有仓认证配置。"
  riskNotes:
    - "公开 pause 仓与私有组件仓混用时必须分别验证，不得用公开镜像拉取成功代替私仓认证测试。"
verification:
  steps:
    - action: "使用与现场一致的公开/私有仓组合重新部署管理集群。"
      expected: "所有 cluster-api 组件镜像拉取成功并进入 Ready，认证配置在节点重启后仍有效。"
      evidence: "镜像拉取结果、Pod 状态和重启后配置"
provenance:
  sources:
    -
      id: "source-72"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 72
      excerptFields:
        问题: "管理集群安装卡住，cluster-api 组件未全部启动"
        根因: "containerd 缺少 certs.d，私有仓认证失败"
        处置: "创建管理集群前确认 containerd 和 kubelet 仓库配置"
    -
      id: "source-private-pause"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx"
      locator:
        row: 10
        section: "6.25号现场支撑问题记录"
      excerptFields:
        现象: "私有仓场景 kubelet 配置认证失败，集群部署失败"
        边界: "pause 镜像在公开仓而其他镜像在私有仓"
retrieval:
  keywords:
    - "certs.d"
    - "containerd"
    - "私有仓"
    - "cluster-api"
causes:
  -
    statement: "/etc/containerd 下缺少私有仓认证配置目录。"
    certainty: "reported"
    evidenceRefs:
      - "source-72"
      - "source-private-pause"
---

# FM-DEPLOY-019-PRIVATE-REGISTRY-AUTH-CONFIG-MISSING：私有仓认证目录缺失导致管理集群组件镜像拉取失败

## 机制说明

管理集群安装过程中，containerd 缺少 certs.d 私有仓配置，cluster-api 组件镜像认证失败并卡住安装。

- /etc/containerd 下缺少私有仓认证配置目录。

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

- 网上问题.csv 物理行 72
