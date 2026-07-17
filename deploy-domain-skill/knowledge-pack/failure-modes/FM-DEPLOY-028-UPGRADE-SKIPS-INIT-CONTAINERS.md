---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-028-UPGRADE-SKIPS-INIT-CONTAINERS"
  title: "升级流程遗漏 init container 镜像更新"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "functional"
  confidence:
    level: "likely"
    basis: "版本问题记录给出症状和根因摘要，仍需结合关联 Issue、PR 与目标版本代码审核"
scope:
  lifecycle:
    - "upgrade"
  components:
    - "cluster-api-provider-bke"
    - "init-container"
summary: "组件升级只处理主容器，没有同步更新 init container，导致 init container tag 保持旧版本。"
symptoms:
  -
    statement: "升级操作没有处理 init 容器，tag 无法升级"
    evidenceRefs:
      - "source-7"
causes:
  -
    statement: "升级对象枚举没有覆盖 init containers。"
    certainty: "reported"
    evidenceRefs:
      - "source-7"
signals:
  - type: "config"
    value: "升级后 Pod 主容器使用新镜像 tag，但 initContainers 仍保留旧 tag"
detection:
  steps:
    - action: "对比升级前后工作负载 spec.containers 与 spec.initContainers 的镜像，并与目标版本清单核对。"
      expected: "故障成立时主容器已升级，而属于同一组件的 init container 未被升级逻辑枚举。"
      evidence: "工作负载 YAML、版本清单和升级日志"
remediation:
  fixes:
    - "升级对象枚举同时覆盖 containers 与 initContainers，并按组件版本规则更新镜像；参考 Issue #185 / PR #280。"
  riskNotes:
    - "不得对无关 init container 进行全局替换，需按组件和镜像来源匹配。"
verification:
  steps:
    - action: "对含 init container 的组件执行升级和回滚测试。"
      expected: "主容器与 init container 均匹配目标版本，Pod 能重新创建，回滚时版本也一致恢复。"
      evidence: "工作负载 YAML、Pod 状态和镜像摘要"
provenance:
  sources:
    -
      id: "source-7"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv"
      locator:
        row: 7
      excerptFields:
        问题: "升级操作没有处理 init 容器，tag 无法升级"
        根因: "升级逻辑遗漏 init container"
        处置: "Issue #185 / PR #280"
retrieval:
  keywords:
    - "升级"
    - "init container"
    - "image tag"
---

# FM-DEPLOY-028-UPGRADE-SKIPS-INIT-CONTAINERS：升级流程遗漏 init container 镜像更新

## 机制说明

组件升级只处理主容器，没有同步更新 init container，导致 init container tag 保持旧版本。

- 升级对象枚举没有覆盖 init containers。

## 适用与排除分析

当前范围来自版本问题记录，必须结合关联 Issue、PR、目标分支和现场证据审核。相似症状但根因不成立时不得确认命中。

## 正反例

- 正例：事故症状与对应的状态、配置、日志或代码机制同时成立。
- 反例：仅阶段或组件名称相同，没有本条根因证据。

## 审核问题

- 关联 Issue 与 PR 是否确实支持当前根因？
- 影响范围、修复版本和回归场景是否完整？
- 是否需要补充检测、修复和验证步骤？

## 来源说明

- 相比2512版本问题记录.csv 物理行 7
