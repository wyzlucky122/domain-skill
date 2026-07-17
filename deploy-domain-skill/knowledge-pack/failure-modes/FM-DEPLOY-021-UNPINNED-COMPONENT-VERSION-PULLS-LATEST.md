---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-021-UNPINNED-COMPONENT-VERSION-PULLS-LATEST"
  title: "组件版本未固定导致发行版拉取 latest 制品"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "functional"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "artifact-preparation"
    - "bootstrap"
  components:
    - "bkeadm"
    - "bkeagent"
    - "bke-manifests"
  deploymentModes:
    - "offline"
  versions:
    - "1021"
    - "v25.09"
summary: "发行包或 bkeadm 使用 latest 标签时，历史版本安装可能拉取与发行版不一致的组件镜像，导致离线安装失败或版本漂移。"
symptoms:
  -
    statement: "bke manifest 组件 tag 为 latest"
    evidenceRefs:
      - "source-69"
  -
    statement: "v25.09 引导节点镜像拉取失败"
    evidenceRefs:
      - "source-83"
signals:
  - type: "config"
    value: "发行 manifest 或 bkeadm 拉取逻辑包含 latest 标签而非发行版固定版本"
detection:
  steps:
    - action: "枚举发行包、manifest、脚本和运行中工作负载的镜像标签与摘要，并与版本清单对比。"
      expected: "故障成立时至少一个组件使用 latest 或与发行版清单不一致的制品。"
      evidence: "版本清单、manifest、镜像摘要和流水线产物"
remediation:
  fixes:
    - "将组件标签绑定到发行版固定版本，并在流水线增加 latest 禁用、版本一致性和离线制品完整性检查。"
  riskNotes:
    - "仅替换标签不足以证明制品一致，需同时核对镜像摘要和多架构清单。"
verification:
  steps:
    - action: "在无外网环境用同一发行包重复安装并核对全部组件版本。"
      expected: "不访问 latest，所有镜像均来自发行清单且安装结果可复现。"
      evidence: "网络访问记录、镜像摘要和组件版本"
provenance:
  sources:
    -
      id: "source-69"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 69
      excerptFields:
        问题: "bke manifest 组件 tag 为 latest"
        根因: "设计未固定发行版组件标签"
        处置: "随版本组件 tag 一并治理"
    -
      id: "source-83"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 83
      excerptFields:
        问题: "v25.09 引导节点镜像拉取失败"
        根因: "bkeadm 写死拉取 latest bkeagent"
        处置: "增加版本检查和流水线校验"
retrieval:
  keywords:
    - "latest"
    - "bkeagent"
    - "组件版本"
    - "离线包"
causes:
  -
    statement: "组件标签或拉取逻辑没有绑定发行版要求的固定版本。"
    certainty: "reported"
    evidenceRefs:
      - "source-69"
      - "source-83"
---

# FM-DEPLOY-021-UNPINNED-COMPONENT-VERSION-PULLS-LATEST：组件版本未固定导致发行版拉取 latest 制品

## 机制说明

发行包或 bkeadm 使用 latest 标签时，历史版本安装可能拉取与发行版不一致的组件镜像，导致离线安装失败或版本漂移。

- 组件标签或拉取逻辑没有绑定发行版要求的固定版本。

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

- 网上问题.csv 物理行 69
- 网上问题.csv 物理行 83
