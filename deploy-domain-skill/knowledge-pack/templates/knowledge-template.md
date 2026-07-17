---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainKnowledge
metadata:
  id: KNOWLEDGE-DEPLOY-XXX
  title: 待填写知识标题
  status: draft
scope:
  lifecycle:
    - 待填写生命周期
  components:
    - 待填写组件
provenance:
  sources:
    - type: other
      path: 待填写来源路径
      locator: 待填写来源位置
---

# KNOWLEDGE-DEPLOY-XXX：待填写知识标题

## 概述

简要说明这项知识描述的领域对象、关系或行为。

## 适用范围

记录适用组件、生命周期、版本、部署模式、环境和拓扑。历史行为不得直接外推到其他版本。

## 领域事实

只记录有来源支持的事实，例如：

- 组件职责和依赖关系。
- 配置字段语义和默认值。
- 端口、目录和制品结构。
- 生命周期、状态和转换关系。
- 版本兼容与环境边界。

## 关系与约束

解释不同对象之间如何关联，以及哪些条件会改变上述事实。

## 使用方式

说明代码评审、方案设计、Issue 定位或测试设计应如何使用这些知识，但不要把它改写成完整 Workflow。

## 已知边界

记录来源冲突、未确认结论、历史版本差异和容易误用的场景。

## 来源

记录来源文件、Issue、代码、文档或测试用例及其精确位置。

