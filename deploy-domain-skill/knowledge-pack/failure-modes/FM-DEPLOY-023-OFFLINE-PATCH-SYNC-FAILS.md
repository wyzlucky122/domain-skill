---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-023-OFFLINE-PATCH-SYNC-FAILS"
  title: "离线前台补丁包同步失败"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "functional"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "upgrade"
  components:
    - "installer-service"
    - "installer-website"
  deploymentModes:
    - "offline"
summary: "通过 openFuyao 前端同步离线补丁包时报错，前后端均存在相关修复记录。"
symptoms:
  -
    statement: "离线前台升级时同步补丁包报错"
    evidenceRefs:
      - "source-13"
  -
    statement: "离线前台升级时同步补丁包报错"
    evidenceRefs:
      - "source-14"
signals:
  - type: "event"
    value: "前端同步离线补丁包时报错，前后端均有相关修复记录"
detection:
  steps:
    - action: "保存前端请求、后端响应、installer-service 日志和补丁包元数据，定位失败发生在上传、解析、存储还是状态回传。"
      expected: "故障成立时同一次同步请求在可识别阶段返回错误，并能由前后端日志关联。"
      evidence: "浏览器请求、服务日志、补丁包清单和任务状态"
remediation:
  fixes:
    - "结合 installer-service PR #91 与 installer-website PR #144 审核并应用目标版本对应修复。"
  riskNotes:
    - "当前事故表没有记录可复用根因，不能仅凭“同步报错”使用固定清理或重传命令。"
verification:
  steps:
    - action: "使用已知完整的离线补丁包执行上传、同步和页面状态刷新。"
      expected: "同步任务成功，前后端状态一致，补丁元数据可被后续升级流程读取。"
      evidence: "接口响应、服务日志、页面状态和补丁清单"
provenance:
  sources:
    -
      id: "source-13"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 13
      excerptFields:
        问题: "离线前台升级时同步补丁包报错"
        处置: "installer-service PR#91"
    -
      id: "source-14"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 14
      excerptFields:
        问题: "离线前台升级时同步补丁包报错"
        处置: "installer-website PR#144"
retrieval:
  keywords:
    - "离线补丁"
    - "补丁包同步"
    - "installer-service"
    - "installer-website"
causes:
  -
    statement: "事故表未记录可复用根因，需要结合 installer-website#51、service PR#91 和 website PR#144 审核。"
    certainty: "reported"
    evidenceRefs:
      - "source-13"
      - "source-14"
---

# FM-DEPLOY-023-OFFLINE-PATCH-SYNC-FAILS：离线前台补丁包同步失败

## 机制说明

通过 openFuyao 前端同步离线补丁包时报错，前后端均存在相关修复记录。

- 事故表未记录可复用根因，需要结合 installer-website#51、service PR#91 和 website PR#144 审核。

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

- 相比2512版本问题记录.csv 物理行 13
- 相比2512版本问题记录.csv 物理行 14
