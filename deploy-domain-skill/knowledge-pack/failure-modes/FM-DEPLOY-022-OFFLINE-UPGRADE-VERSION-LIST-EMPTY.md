---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-022-OFFLINE-UPGRADE-VERSION-LIST-EMPTY"
  title: "离线前台升级无法获取可升级版本"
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
  versions:
    - "v25.09"
summary: "离线使用前台升级时，可升级版本列表为空，用户无法从界面选择目标版本。"
symptoms:
  -
    statement: "v25.09 离线安装没有可选版本"
    evidenceRefs:
      - "source-85"
  -
    statement: "离线使用前台升级时可升级版本列表为空"
    evidenceRefs:
      - "source-12"
signals:
  - type: "status"
    value: "离线前台升级页面返回空的可升级版本列表"
detection:
  steps:
    - action: "检查离线包中的版本元数据、后端版本查询响应、目标分支合入内容和前端过滤条件。"
      expected: "故障成立时版本制品存在但元数据未被发现、接口返回空或被错误过滤。"
      evidence: "离线包文件、接口响应、服务日志和前端请求"
remediation:
  fixes:
    - "补齐影响范围内的版本分支与离线包元数据，并把离线升级版本列表纳入发包自动冒烟。"
  riskNotes:
    - "原材料未给出唯一代码根因，应用关联 PR 前需核对目标版本。"
verification:
  steps:
    - action: "导入目标离线升级包并从前台重新查询版本。"
      expected: "列表显示受支持目标版本，选择后能够进入后续升级校验。"
      evidence: "页面、接口响应和升级任务记录"
provenance:
  sources:
    -
      id: "source-85"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 85
      excerptFields:
        问题: "v25.09 离线安装没有可选版本"
        根因: "特性分支合入不完整、离线包测试滞后"
        处置: "完善影响范围和发包自动冒烟"
    -
      id: "source-12"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 12
      excerptFields:
        问题: "离线使用前台升级时可升级版本列表为空"
        处置: "关联 installer-service#45 / PR#81"
retrieval:
  keywords:
    - "离线升级"
    - "可升级版本"
    - "installer-service"
    - "版本列表为空"
causes:
  -
    statement: "特性影响范围和版本分支合入不完整，且离线包测试晚于发包；具体代码根因仍需结合 Issue 与 PR 审核。"
    certainty: "reported"
    evidenceRefs:
      - "source-85"
      - "source-12"
---

# FM-DEPLOY-022-OFFLINE-UPGRADE-VERSION-LIST-EMPTY：离线前台升级无法获取可升级版本

## 机制说明

离线使用前台升级时，可升级版本列表为空，用户无法从界面选择目标版本。

- 特性影响范围和版本分支合入不完整，且离线包测试晚于发包；具体代码根因仍需结合 Issue 与 PR 审核。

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

- 网上问题.csv 物理行 85
- 相比2512版本问题记录.csv 物理行 12
