---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainWorkflow
metadata:
  id: WORKFLOW-DEPLOY-006
  title: Failure Mode 图谱召回
  status: draft
scope:
  lifecycle:
    - precheck
    - artifact-preparation
    - bootstrap
    - management-plane-install
    - workload-cluster-install
    - addon-install
    - scale-out
    - scale-in
    - upgrade
    - operations
    - uninstall
provenance:
  sources:
    - path: deploy-domain-skill/knowledge-pack/failure-modes
      locator: FM-*.md Frontmatter
    - path: deploy-domain-skill/knowledge-pack/references/failure-mode-graph.yaml
      locator: indexes、failureModes、relatedFailureModes
---

# WORKFLOW-DEPLOY-006：Failure Mode 图谱召回

## 目标

从任务、代码或现场信息召回直接相关的 Failure Mode，再沿关系网扩展一跳，补充可能受同一组件、仓库、生命周期、部署模式或版本影响的相邻历史问题。

图谱中的边是“建议联合检查”的候选关联，不是已确认因果关系。

## 召回流程

1. 从任务或仓库画像提取种子信号：
   - 仓库和模块名称。
   - 组件、CR Kind、API 路径、配置字段和命令。
   - 生命周期和部署模式。
   - openFuyao、Kubernetes、运行时及制品版本。
   - 错误、状态、日志和行为关键词。
2. 在 `references/failure-mode-graph.yaml` 的 `indexes` 和 `failureModes[].facets` 中查找精确命中，形成直接候选：
   - 仓库或组件精确命中优先。
   - 生命周期、部署模式和版本用于缩小范围。
   - 关键词只作为补充，不能单独确认问题。
3. 对每个直接候选读取其 `relatedFailureModes`，扩展一跳邻居：
   - 合并重复邻居，保留最高关联分和关联原因。
   - 默认不继续扩展第二跳。
   - 版本明确不兼容的邻居直接排除。
4. 形成召回 Bundle：
   - 直接候选最多 8 条。
   - 相邻候选最多 12 条。
   - 优先保留共享仓库、组件和版本的邻居。
   - 仅共享宽泛生命周期且没有其他关联的候选降权或排除。
5. 只读取 Bundle 中 FM 文件的完整内容，使用 `scope`、`signals`、`detection` 和 `exclusions` 再过滤。
6. 用目标代码、配置、调用链、日志或测试验证剩余候选。

## 输出记录

使用图谱召回的任务应记录：

- 种子信号。
- 直接召回的 FM。
- 一跳扩展的 FM、关联分和关联原因。
- 因版本、模式、排除条件或证据不足而丢弃的候选。
- 最终用于正式分析的 FM Bundle。

## 结论边界

- 图谱关联不能直接成为 finding。
- 所有当前 FM 均为 `draft` 时，只能先作为历史经验和检查假设。
- 没有直接候选时，不得仅靠宽泛生命周期强行扩展整张图。
- 图谱不存在、过期或不可解析时，退回逐个 FM 的组件、生命周期和关键词检索，并报告覆盖缺口。
