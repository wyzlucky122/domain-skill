---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainKnowledge
metadata:
  id: KNOWLEDGE-DEPLOY-007
  title: gh-25.12 自定义制品仓地址与主机解析历史行为
  status: draft
scope:
  lifecycle: [bootstrap, management-plane-install, workload-cluster-install]
  components: [bkeadm, cluster-api-provider-bke, otherRepo, otherSource, /etc/hosts]
provenance:
  sources:
    - path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      sheet: 工行2512版本问题合入记录
      rows: [6, 8]
    - path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      sheet: 6.25号现场支撑问题记录
      rows: [2, 6]
---

# KNOWLEDGE-DEPLOY-007：gh-25.12 自定义制品仓地址与主机解析历史行为

## 概述

该版本的自定义镜像仓、二进制仓地址处理同时涉及参数接受格式和节点名称解析副作用。

## 领域事实

- 问题记录称 `bke init --otherRepo/--otherSource` 曾只接受 IP，不能直接使用域名。
- 一版修正会把输入域名解析成 IP 并写入默认 BKECluster 文件；仓库 IP 变化后可能需要进一步处理。
- 自定义仓安装曾修改节点 `/etc/hosts`：引导节点写仓库域名映射，管理或业务节点还会写节点 hostname、`master.bocloud.com` 与 F5 地址映射。
- 工行场景要求避免安装流程改写节点 `/etc/hosts`，由既有名称解析体系提供稳定解析。

## 使用方式

评审自定义仓方案时同时核对参数保存的是域名还是解析后的 IP、解析由 DNS 还是 hosts 提供、IP 变化后的更新语义，以及安装是否产生宿主机副作用。

## 已知边界

这是 gh-25.12 的历史行为，不代表当前版本仍限制域名或仍修改 hosts。现场支撑表与版本合入表存在重复记录，应以目标分支代码和正式文档确认最终语义。

