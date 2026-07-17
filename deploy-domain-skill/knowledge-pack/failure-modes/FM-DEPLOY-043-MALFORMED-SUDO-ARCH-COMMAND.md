---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-043-MALFORMED-SUDO-ARCH-COMMAND"
  title: "节点安装的 sudo 架构探测命令格式错误"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "functional"
  confidence:
    level: "likely"
    basis: "事故记录给出症状与原因摘要，仍需结合目标版本代码审核"
scope:
  lifecycle:
    - "workload-cluster-install"
  components:
    - "bkeagent"
    - "shell"
    - "sudo"
summary: "节点安装阶段执行架构探测命令时 sudo/管道表达式格式错误，导致安装命令失败。"
symptoms:
  -
    statement: "节点安装失败，架构探测 sudo 命令报错"
    evidenceRefs:
      - "source-73"
causes:
  -
    statement: "生成的提权命令语法或 sudo 配置不正确。"
    certainty: "reported"
    evidenceRefs:
      - "source-73"
signals:
  - type: "command-output"
    value: "节点安装执行的 sudo/架构探测命令语法错误，无法得到 amd64 或 arm64"
detection:
  steps:
    - action: "保存控制器生成的完整命令，在与目标节点相同 shell 和 sudo 策略下单独执行。"
      expected: "故障成立时命令解析失败或 uname/sed 管道被错误拼接，未输出受支持架构。"
      evidence: "生成命令、shell 错误、sudo 策略和命令输出"
remediation:
  fixes:
    - "去除不必要的提权并使用语法明确的架构探测与映射逻辑读取环境信息。"
  riskNotes:
    - "修复需覆盖 x86_64、aarch64 和未知架构的明确失败语义。"
verification:
  steps:
    - action: "在 amd64、arm64 及受限 sudo 环境执行节点安装预检。"
      expected: "命令稳定返回规范架构值，不使用不必要提权，未知值被明确拒绝。"
      evidence: "命令输出、安装日志和 agent 制品选择"
provenance:
  sources:
    -
      id: "source-73"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 73
      excerptFields:
        问题: "节点安装失败，架构探测 sudo 命令报错"
        根因: "提权命令有问题"
        处置: "去除不必要提权并直接读取环境信息"
retrieval:
  keywords:
    - "sudo"
    - "uname -m"
    - "架构探测"
    - "节点安装"
---

# FM-DEPLOY-043-MALFORMED-SUDO-ARCH-COMMAND：节点安装的 sudo 架构探测命令格式错误

## 机制说明

节点安装阶段执行架构探测命令时 sudo/管道表达式格式错误，导致安装命令失败。

## 适用与排除分析

当前范围来自事故记录；必须结合目标版本和现场证据审核。

## 正反例

- 正例：症状与结构化根因证据同时成立。
- 反例：只有相似报错而根因不同。

## 审核问题

- 根因与修复是否已由代码证实？
- 是否需要补充检测、修复与验证步骤？

## 来源说明

- 网上问题.csv 物理行 73
