---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-049-CERTIFICATE-CHAIN-ROOT-CA-MISMATCH
  title: 证书链场景向 ServiceAccount Pod 注入错误 CA
  status: draft
classification:
  domain: install-deploy
  category: security
  confidence:
    level: likely
    basis: 问题记录明确给出启动参数、错误证书文件和认证失败链路，仍需审核 PR
scope:
  lifecycle: [workload-cluster-install, operations]
  components: [kube-controller-manager, ServiceAccount, kube-apiserver]
summary: 使用证书链安装集群时，kube-controller-manager 的 root-ca-file 仍指向 ca.crt 而不是 ca-chain.crt，Pod 内注入的 CA 无法完成 APIServer 证书链校验。
symptoms:
  - statement: 已配置 RBAC 的 Pod 请求 APIServer 时仍发生证书认证失败
    evidenceRefs: [source-chain-pr, source-chain-site]
causes:
  - statement: kube-controller-manager 的 --root-ca-file 未随证书链配置切换到 ca-chain.crt。
    certainty: reported
    evidenceRefs: [source-chain-pr, source-chain-site]
signals:
  - type: "log"
    value: "Pod 请求 APIServer 出现 x509 证书链校验失败，controller-manager root-ca-file 仍指向 ca.crt"
detection:
  steps:
    - action: "对比 kube-controller-manager --root-ca-file、Pod 注入的 CA 和 APIServer 返回的完整证书链。"
      expected: "故障成立时 Pod 信任 ca.crt，但 APIServer 需要 ca-chain.crt 才能完成链路校验。"
      evidence: "进程参数、Pod CA 内容、openssl 证书链和请求日志"
remediation:
  fixes:
    - "证书链场景将 kube-controller-manager --root-ca-file 配置为 /etc/kubernetes/pki/ca-chain.crt，并在生成逻辑中保持一致。"
  riskNotes:
    - "替换 CA 会影响所有新建 ServiceAccount Pod，需验证旧 Pod、证书轮换和默认单 CA 场景。"
verification:
  steps:
    - action: "创建带最小 RBAC 的测试 ServiceAccount Pod 并请求 APIServer。"
      expected: "TLS 证书链校验成功，授权结果仅由 RBAC 决定，默认 CA 场景无回归。"
      evidence: "Pod 内 CA、API 请求结果和 controller-manager 参数"
provenance:
  sources:
    - id: source-chain-pr
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 11, section: 工行2512版本问题合入记录}
      url: https://gitcode.com/openFuyao/cluster-api-provider-bke/issues/124
    - id: source-chain-site
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 17, section: 6.25号现场支撑问题记录}
      url: https://gitcode.com/openFuyao/cluster-api-provider-bke/pull/413
retrieval:
  keywords: [证书链, ca-chain.crt, root-ca-file, ServiceAccount, APIServer, 证书校验]
---

# FM-DEPLOY-049：证书链场景向 ServiceAccount Pod 注入错误 CA

## 机制说明

RBAC 授权发生在 TLS 身份校验之后。即使角色权限正确，只要 Pod 信任的根 CA 与 APIServer 证书链不匹配，请求仍会在认证前失败。

## 适用与排除分析

只适用于自定义证书链场景。应检查 Pod 中 CA 内容、controller-manager 参数和 APIServer 证书链；HTTP 403 权限拒绝通常属于 RBAC 问题而非本 FM。

## 审核问题

- 所有生成路径是否一致使用证书链文件？
- 证书轮换后注入内容是否同步更新？
