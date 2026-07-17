---
apiVersion: "knowledge.openfuyao.io/v1"
kind: "FailureMode"
metadata:
  id: "FM-DEPLOY-017-REGISTRY-CERT-DELETED-WITH-DOCKER"
  title: "卸载 Docker 误删本地镜像仓证书"
  status: "draft"
classification:
  domain: "install-deploy"
  category: "functional"
  confidence:
    level: "likely"
    basis: "事故记录给出可复用根因描述，尚需结合目标版本代码审核"
scope:
  lifecycle:
    - "operations"
  components:
    - "registry"
    - "docker"
    - "certificate"
  deploymentModes:
    - "offline"
  versions:
    - "v25.09"
summary: "本地镜像仓证书存放在 /etc/docker 下，卸载 Docker 删除该目录后，镜像仓因证书缺失无法访问。"
symptoms:
  -
    statement: "卸载 Docker 后本地镜像仓无证书、无法访问"
    evidenceRefs:
      - "source-55"
signals:
  - type: "config"
    value: "卸载 Docker 后 /etc/docker 下的本地镜像仓证书消失，TLS 访问失败"
detection:
  steps:
    - action: "核对卸载 Docker 前后的证书路径、镜像仓 TLS 错误和证书实际依赖方。"
      expected: "故障成立时镜像仓证书随 /etc/docker 被删除，仓库端点仍依赖该证书。"
      evidence: "文件清单、卸载记录和 TLS/镜像拉取日志"
remediation:
  workarounds:
    - "从可信备份恢复匹配的仓库证书后重新加载相关服务。"
  fixes:
    - "将 openFuyao 本地镜像仓证书迁移到由 openFuyao 管理的独立目录，并更新引用。"
  riskNotes:
    - "不得生成或替换未知证书；必须核对私钥、SAN、信任链和权限。"
verification:
  steps:
    - action: "在测试环境卸载 Docker 并验证本地仓库 TLS 与镜像拉取。"
      expected: "Docker 生命周期变化不再删除仓库证书，仓库访问持续正常。"
      evidence: "证书文件、TLS 握手和镜像拉取结果"
provenance:
  sources:
    -
      id: "source-55"
      type: "incident-report"
      path: "knowledge-development/raw-sources/incident-reports/网上问题.csv"
      locator:
        row: 55
      excerptFields:
        问题: "卸载 Docker 后本地镜像仓无证书、无法访问"
        根因: "镜像仓证书存放在 /etc/docker 被一并删除"
        处置: "整改为迁移到 openFuyao 自有目录"
retrieval:
  keywords:
    - "/etc/docker"
    - "registry证书"
    - "卸载docker"
    - "镜像仓"
causes:
  -
    statement: "openFuyao 镜像仓证书与 Docker 生命周期错误耦合。"
    certainty: "reported"
    evidenceRefs:
      - "source-55"
---

# FM-DEPLOY-017-REGISTRY-CERT-DELETED-WITH-DOCKER：卸载 Docker 误删本地镜像仓证书

## 机制说明

本地镜像仓证书存放在 /etc/docker 下，卸载 Docker 删除该目录后，镜像仓因证书缺失无法访问。

- openFuyao 镜像仓证书与 Docker 生命周期错误耦合。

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

- 网上问题.csv 物理行 55
