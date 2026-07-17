---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainRule
metadata:
  id: RULE-DEPLOY-003
  title: 发行制品必须使用一致且固定的版本标识
  status: draft
scope:
  lifecycle: [artifact-preparation, bootstrap, upgrade]
  components: [bkeadm, bkeagent, bke-manifests, helm-chart, offline-package]
provenance:
  sources:
    - path: knowledge-development/raw-sources/incident-reports/网上问题.csv
      rows: [69, 80, 83, 85]
    - path: knowledge-development/raw-sources/incident-reports/相比2512版本问题记录.csv
      rows: [25]
---

# RULE-DEPLOY-003：发行制品必须使用一致且固定的版本标识

## 规则

正式版和离线包中的镜像、Chart、模板、CRD、二进制及依赖组件必须绑定发行版明确版本，不得依赖 latest 或未交付分支字段。

## 检查方法

1. 比较发行清单、镜像标签、Chart appVersion、模板字段和 CRD Schema。
2. 禁止发行包引用 latest、开发分支或目标版本未交付字段。
3. 在与生产一致的纯离线环境执行安装和升级冒烟。
4. 校验 Chart 包名、addon name、组件版本和离线包索引一致。
5. 版本分支合入不完整时阻断发布。

## 来源问题

历史记录包括 bkeagent 固定拉取 latest、manifest 使用 latest、Chart 名称与 addon 名称不一致、模板包含 CRD 不支持字段，以及离线包缺少可选版本。

