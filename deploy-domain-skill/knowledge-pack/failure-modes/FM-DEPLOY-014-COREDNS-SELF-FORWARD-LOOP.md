---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-014-COREDNS-SELF-FORWARD-LOOP"
  title: "DNS 配置使 CoreDNS 查询无限回环并崩溃"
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
    - "coredns"
    - "resolv.conf"
  versions:
    - "rc.2"
    - "v25.09"
summary: "CoreDNS 上游或节点 resolv.conf 指向本地回环解析器时，查询可能被反复转发回自身并触发 loop 保护或 Pod 崩溃。"
symptoms:
  -
    statement: "手动重定向后 CoreDNS 无法正常启动"
    evidenceRefs:
      - "source-41"
  -
    statement: "扩容节点连接失败，resolv.conf 持续出现 127.0.0.1"
    evidenceRefs:
      - "source-54"
signals:
  - type: "log"
    value: "CoreDNS 出现 loop 相关启动失败，且上游或 resolv.conf 含指向本地回环解析器的地址"
detection:
  steps:
    - action: "检查 CoreDNS Corefile、Pod 实际 resolv.conf 和节点 resolv.conf 的转发链，确认查询是否返回 CoreDNS 自身。"
      expected: "故障成立时上游解析路径形成闭环，CoreDNS 触发 loop 保护或反复崩溃。"
      evidence: "CoreDNS 日志、Corefile、resolv.conf 和 DNS 查询链路"
remediation:
  fixes:
    - "将 CoreDNS 上游改为可达且不会回指自身的 DNS，并清理错误的 127.0.0.1 回环配置。"
  riskNotes:
    - "不建议仅禁用 loop 插件掩盖配置环路；该插件是防止无限查询的重要保护。"
verification:
  steps:
    - action: "从节点和 Pod 执行内部域名、外部域名与失败域名查询。"
      expected: "CoreDNS 稳定 Ready，查询不再循环，扩容所需域名可正确解析。"
      evidence: "CoreDNS 状态、日志和 dig/nslookup 结果"
provenance:
  sources:
    -
      id: "source-41"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 41
      excerptFields:
        问题: "手动重定向后 CoreDNS 无法正常启动"
        根因: "DNS 查询无限转发回 CoreDNS 自身"
        处置: "历史规避为禁用 loop 插件；需审核风险"
    -
      id: "source-54"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 54
      excerptFields:
        问题: "扩容节点连接失败，resolv.conf 持续出现 127.0.0.1"
        根因: "本地回环 DNS 可能形成解析环路"
        处置: "历史规避为清理回环地址"
retrieval:
  keywords:
    - "CoreDNS"
    - "loop"
    - "resolv.conf"
    - "127.0.0.1"
causes:
  -
    statement: "DNS 上游配置形成 CoreDNS 自转发环路。"
    certainty: "reported"
    evidenceRefs:
      - "source-41"
      - "source-54"
---

# FM-DEPLOY-014-COREDNS-SELF-FORWARD-LOOP：DNS 配置使 CoreDNS 查询无限回环并崩溃

## 机制说明

CoreDNS 上游或节点 resolv.conf 指向本地回环解析器时，查询可能被反复转发回自身并触发 loop 保护或 Pod 崩溃。

- DNS 上游配置形成 CoreDNS 自转发环路。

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

- 网上问题.csv 物理行 41
- 网上问题.csv 物理行 54
