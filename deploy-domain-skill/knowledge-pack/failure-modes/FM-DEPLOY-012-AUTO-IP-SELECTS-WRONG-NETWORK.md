---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-012-AUTO-IP-SELECTS-WRONG-NETWORK"
  title: "自动地址探测选择外部网络导致集群地址错误"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "functional"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "bootstrap"
    - "workload-cluster-install"
  components:
    - "bkeadm"
    - "k3s"
    - "kube-apiserver"
  versions:
    - "rc.3"
summary: "未显式配置 hostIP 或 APIServer 地址时，地址探测通过连接公共 DNS 获取出口地址，可能选中业务外网而非带内地址。"
symptoms:
  -
    statement: "业务集群 kube-apiserver 绑定对外地址而非带内地址"
    evidenceRefs:
      - "source-18"
  -
    statement: "bke init 未指定 hostIP 时 k3s server IP 不符合预期"
    evidenceRefs:
      - "source-19"
signals:
  - type: "config"
    value: "生成的 hostIP、k3s server IP 或 kube-apiserver 绑定地址属于外部网络而非集群带内网络"
detection:
  steps:
    - action: "对比自动探测结果、节点接口地址、默认路由和期望带内网段，并检查生成配置中的 APIServer 地址。"
      expected: "故障成立时自动结果对应连接 8.8.8.8:53 的出口地址，而不是部署声明的带内地址。"
      evidence: "节点地址、路由、生成配置和启动参数"
remediation:
  fixes:
    - "使用 bke init --hostIP 显式指定引导地址，并在集群配置中显式填写 APIServer 或控制面地址。"
  riskNotes:
    - "地址必须同时满足节点可达性、证书 SAN 和高可用入口设计。"
verification:
  steps:
    - action: "使用显式地址重新生成配置并部署或在测试环境复现。"
      expected: "k3s server 和 kube-apiserver 绑定预期带内地址，所有目标节点可达。"
      evidence: "生成配置、进程参数和多节点连通性"
provenance:
  sources:
    -
      id: "source-18"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 18
      excerptFields:
        问题: "业务集群 kube-apiserver 绑定对外地址而非带内地址"
        根因: "APIServer 为空时模板使用对外地址"
        处置: "显式配置 APIServer；关联修复 PR #241"
    -
      id: "source-19"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 19
      excerptFields:
        问题: "bke init 未指定 hostIP 时 k3s server IP 不符合预期"
        根因: "模拟连接 8.8.8.8:53 得到非带内地址"
        处置: "使用 bke init --hostIP 显式指定"
retrieval:
  keywords:
    - "hostIP"
    - "APIServer"
    - "8.8.8.8"
    - "带内地址"
causes:
  -
    statement: "默认地址探测使用连接 8.8.8.8:53 的出口地址，不能保证属于集群带内网络。"
    certainty: "reported"
    evidenceRefs:
      - "source-18"
      - "source-19"
---

# FM-DEPLOY-012-AUTO-IP-SELECTS-WRONG-NETWORK：自动地址探测选择外部网络导致集群地址错误

## 机制说明

未显式配置 hostIP 或 APIServer 地址时，地址探测通过连接公共 DNS 获取出口地址，可能选中业务外网而非带内地址。

- 默认地址探测使用连接 8.8.8.8:53 的出口地址，不能保证属于集群带内网络。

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

- 网上问题.csv 物理行 18
- 网上问题.csv 物理行 19
