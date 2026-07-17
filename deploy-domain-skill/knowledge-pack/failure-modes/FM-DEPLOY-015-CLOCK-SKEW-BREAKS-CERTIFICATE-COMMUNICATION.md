---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-015-CLOCK-SKEW-BREAKS-CERTIFICATE-COMMUNICATION"
  title: "节点时间不同步导致证书和节点通信失败"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "environment"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "precheck"
    - "workload-cluster-install"
  components:
    - "certificate"
    - "bkeagent"
    - "kube-apiserver"
  versions:
    - "rc.2"
    - "rc.3"
    - "1021"
summary: "集群节点时间偏差会使证书被判断为未生效或已过期，进而表现为节点 ping 失败、master join 卡住或集群创建失败。"
symptoms:
  -
    statement: "创建业务集群时 bkeagent ping 节点失败"
    evidenceRefs:
      - "source-32"
  -
    statement: "集群创建失败并报节点 ping 不通"
    evidenceRefs:
      - "source-42"
  -
    statement: "创建集群卡在 master join"
    evidenceRefs:
      - "source-70"
signals:
  - type: "log"
    value: "节点通信出现证书未生效、已过期或 x509 时间窗口错误，同时节点时间存在偏差"
detection:
  steps:
    - action: "采集所有相关节点的当前时间、时区和同步状态，并与证书 NotBefore/NotAfter 对比。"
      expected: "故障成立时节点时间偏差足以使证书落在无效窗口，并与 ping 或 master join 失败同时出现。"
      evidence: "timedatectl/chrony 状态、证书解析结果和通信日志"
remediation:
  fixes:
    - "按现场时间源完成所有节点时间同步，并把时间同步纳入安装前置检查。"
  riskNotes:
    - "生产环境大幅校时可能影响租约和日志顺序，应遵循时间服务规范。"
verification:
  steps:
    - action: "时间同步后重新执行 bkeagent ping、master join 或失败安装阶段。"
      expected: "节点时间在允许偏差内，证书有效，通信和集群创建恢复。"
      evidence: "时间同步状态、证书校验和任务结果"
provenance:
  sources:
    -
      id: "source-32"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 32
      excerptFields:
        问题: "创建业务集群时 bkeagent ping 节点失败"
        根因: "节点间时间不同步"
        处置: "完成时间同步后无后续问题"
    -
      id: "source-42"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 42
      excerptFields:
        问题: "集群创建失败并报节点 ping 不通"
        根因: "时间不同步导致证书过期"
        处置: "文档已强调时间同步"
    -
      id: "source-70"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 70
      excerptFields:
        问题: "创建集群卡在 master join"
        根因: "机器时间不同步"
        处置: "在文档中强调时间同步"
retrieval:
  keywords:
    - "时间同步"
    - "证书过期"
    - "master join"
    - "ping失败"
causes:
  -
    statement: "部署前没有完成所有节点的时间同步。"
    certainty: "reported"
    evidenceRefs:
      - "source-32"
      - "source-42"
      - "source-70"
---

# FM-DEPLOY-015-CLOCK-SKEW-BREAKS-CERTIFICATE-COMMUNICATION：节点时间不同步导致证书和节点通信失败

## 机制说明

集群节点时间偏差会使证书被判断为未生效或已过期，进而表现为节点 ping 失败、master join 卡住或集群创建失败。

- 部署前没有完成所有节点的时间同步。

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

- 网上问题.csv 物理行 32
- 网上问题.csv 物理行 42
- 网上问题.csv 物理行 70
