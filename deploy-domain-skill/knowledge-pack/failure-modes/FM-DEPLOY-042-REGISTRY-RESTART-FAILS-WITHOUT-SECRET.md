---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-042-REGISTRY-RESTART-FAILS-WITHOUT-SECRET"
  title: "服务器重启后 Registry 因缺少密钥无法恢复"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "reliability"
  confidence:
    level: "likely"
    basis: "事故记录给出症状与原因摘要，仍需结合目标版本代码审核"
scope:
  lifecycle:
    - "bootstrap"
    - "operations"
  components:
    - "registry"
    - "k3s"
summary: "离线镜像仓启动后不在本地保存启动密钥，服务器重启时 registry 无法重新拉起，后续镜像拉取失败。"
symptoms:
  -
    statement: "服务器重启后 registry 启动失败，镜像无法拉取"
    evidenceRefs:
      - "source-64"
causes:
  -
    statement: "Registry 重启依赖的密钥没有可恢复的安全持久化机制。"
    certainty: "reported"
    evidenceRefs:
      - "source-64"
signals:
  - type: "log"
    value: "服务器重启后 registry 因缺少启动密钥失败，随后镜像拉取不可用"
detection:
  steps:
    - action: "检查 registry 启动日志、密钥来源、持久化位置和重启后的文件/Secret 可用性。"
      expected: "故障成立时运行时依赖密钥，但重启流程无法安全恢复该密钥。"
      evidence: "服务日志、密钥引用、挂载和镜像拉取事件"
remediation:
  workarounds:
    - "原材料记录历史环境可暂时依赖节点镜像缓存，但这不能作为完整恢复方案。"
  riskNotes:
    - "终态方案需要在安全要求与可恢复性之间设计受控密钥持久化；不得把明文密钥随意写入本地。"
verification:
  steps:
    - action: "在不依赖已有镜像缓存的环境重启服务器并拉取测试镜像。"
      expected: "registry 能通过受控密钥来源自动恢复，客户端重新建立认证并拉取成功。"
      evidence: "registry 状态、密钥审计和镜像拉取结果"
provenance:
  sources:
    -
      id: "source-64"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 64
      excerptFields:
        问题: "服务器重启后 registry 启动失败，镜像无法拉取"
        根因: "registry 缺少密钥；安全要求又不允许直接留存"
        处置: "历史规避依赖镜像缓存，终态方案待确认"
retrieval:
  keywords:
    - "服务器重启"
    - "registry密钥"
    - "镜像拉取"
---

# FM-DEPLOY-042-REGISTRY-RESTART-FAILS-WITHOUT-SECRET：服务器重启后 Registry 因缺少密钥无法恢复

## 机制说明

离线镜像仓启动后不在本地保存启动密钥，服务器重启时 registry 无法重新拉起，后续镜像拉取失败。

## 适用与排除分析

当前范围来自事故记录；必须结合目标版本和现场证据审核。

## 正反例

- 正例：症状与结构化根因证据同时成立。
- 反例：只有相似报错而根因不同。

## 审核问题

- 根因与修复是否已由代码证实？
- 是否需要补充检测、修复与验证步骤？

## 来源说明

- 网上问题.csv 物理行 64
