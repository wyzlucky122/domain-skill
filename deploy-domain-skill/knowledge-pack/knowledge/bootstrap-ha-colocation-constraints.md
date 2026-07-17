---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainKnowledge
metadata:
  id: KNOWLEDGE-DEPLOY-001
  title: 引导节点与高可用 master 共部署的端口和命名约束
  status: draft
  updatedAt: '2026-07-16'
scope:
  lifecycle:
    - bootstrap
    - workload-cluster-install
  deploymentModes:
    - offline
    - high-availability
  versions:
    - k8s-1.28.8-rc3
provenance:
  - type: incident-report
    path: knowledge-development/raw-sources/incident-reports/网上问题.csv
    row: 7
    digest: sha256:96f7156d274dd69674d0965b17298f5f9a9acc513f7b734292363dd226cf92bb
governance:
  reviewRequired: true
  notes: 仅记录事故来源中的历史约束，不能外推到其他版本。
---

# 引导节点与高可用 master 共部署的端口和命名约束

## 适用范围

事故记录对应的环境为 k8s 1.28.8 rc3 离线安装包、bigCloud、3 master + 63 worker，并将引导节点与高可用 master 共部署。以下内容是该环境的历史行为，不代表所有版本的当前规格。

## 端口约束

事故记录称：

- 引导节点默认使用端口 36443。
- 通过前端部署的高可用 master 的 HAProxy 默认也使用端口 36443。
- 两者共部署时发生端口冲突。

来源给出的历史规避方式是通过后端 YAML 部署，并将 HAProxy 端口配置为 36442。

在复用该结论前必须重新确认目标版本的默认端口、端口可配置能力和前端行为。

## 集群名称与命名空间约束

同一事故记录还描述了另一项历史约束：

- 后端 YAML 创建集群时，命名空间缺少 `bke` 前缀会被默认补齐。
- 集群名称不会同步补齐。
- 后续状态查询曾假设命名空间与集群名称相同，可能导致节点信息获取失败。

来源给出的规避方式是集群名称和命名空间均显式使用一致的 `bke` 前缀。

## 使用方式

- 方案设计：检查共部署拓扑中的监听端口是否冲突。
- 代码评审：检查默认值、前后端配置和名称归一化是否一致。
- 问题定位：同时核对实际监听端口、集群名称和命名空间。
- 测试设计：覆盖共部署、端口覆盖以及名称/命名空间不一致场景。

## 来源

- `knowledge-development/raw-sources/incident-reports/网上问题.csv` 物理行 7。

> 本知识为 draft。两个约束来自同一事故记录，但可能对应不同代码路径，审核时可拆分为独立知识条目。

