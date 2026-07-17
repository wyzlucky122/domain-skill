---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-020-SECURITY-AGENT-BLOCKS-CONTAINERD-UNMOUNT"
  title: "安全防护进程占用 containerd 临时挂载导致安装和卸载失败"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "environment"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "workload-cluster-install"
    - "uninstall"
  components:
    - "containerd"
    - "ds_agent"
  versions:
    - "1021"
summary: "安全防护软件访问 containerd 安装期间的临时挂载路径，使安装流程无法卸载该路径；后续卸载同样不完整并留下环境残留。"
symptoms:
  -
    statement: "安装失败且卸载重装仍失败"
    evidenceRefs:
      - "source-76"
signals:
  - type: "log"
    value: "containerd 临时挂载卸载返回 target is busy，进程占用指向第三方安全防护软件"
detection:
  steps:
    - action: "在保留安装日志后检查失败挂载点、mount 信息和占用进程，确认安全进程是否持有该路径。"
      expected: "故障成立时安装或卸载卡在 unmount，且占用证据指向第三方安全进程。"
      evidence: "安装日志、mount、进程打开文件和安全软件日志"
remediation:
  workarounds:
    - "原材料记录在协调卸载防护软件后恢复；执行前必须由安全和业务负责人授权。"
  fixes:
    - "规范 containerd 临时目录与卸载后预检，避免安全软件扫描策略持续占用安装挂载。"
  riskNotes:
    - "不得直接终止生产安全进程或强制卸载未知挂载。"
verification:
  steps:
    - action: "恢复安全策略后重新执行安装、卸载和再次安装。"
      expected: "临时挂载可正常释放，环境无残留，重装成功且安全要求仍满足。"
      evidence: "安装/卸载日志、mount 状态和重装结果"
provenance:
  sources:
    -
      id: "source-76"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 76
      excerptFields:
        问题: "安装失败且卸载重装仍失败"
        根因: "安全防护软件占用 containerd 临时挂载路径，unmount 失败"
        处置: "卸载防护软件后恢复；需整理目录规范和卸载后预检"
retrieval:
  keywords:
    - "containerd"
    - "unmount"
    - "ds_agent"
    - "挂载占用"
causes:
  -
    statement: "第三方安全进程占用 containerd 临时挂载点。"
    certainty: "reported"
    evidenceRefs:
      - "source-76"
---

# FM-DEPLOY-020-SECURITY-AGENT-BLOCKS-CONTAINERD-UNMOUNT：安全防护进程占用 containerd 临时挂载导致安装和卸载失败

## 机制说明

安全防护软件访问 containerd 安装期间的临时挂载路径，使安装流程无法卸载该路径；后续卸载同样不完整并留下环境残留。

- 第三方安全进程占用 containerd 临时挂载点。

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

- 网上问题.csv 物理行 76
