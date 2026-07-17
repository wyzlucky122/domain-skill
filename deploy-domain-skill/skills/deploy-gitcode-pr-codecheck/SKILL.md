---
name: deploy-gitcode-pr-codecheck
description: 修复 openFuyao 安装部署仓库 PR 的 CodeCheck 门禁问题，在通用 gitcode-pr-codecheck 基础上评估自动修复对 Chart、Manifest、脚本、制品、兼容性及升级回滚的领域影响。用户要求处理安装部署 PR 门禁或静态检查失败时使用。
---

# Deploy GitCode PR CodeCheck

1. 完整读取 `../../../skills/gitcode-pr-codecheck/SKILL.md` 并使用其采集、提取和逐条修复流程。
2. 读取 `../../knowledge-pack/workflows/skill-composition.md` 和 `../../knowledge-pack/rules/deployment-review.md`。
3. 对涉及行为变化的修复检索适用 Failure Modes。

## 领域扩展

- 区分纯格式修复与行为修复；行为修复必须进行领域影响分析。
- 检查修复是否改变 Helm 渲染、Kubernetes 资源、Shell 错误处理、版本条件或制品路径。
- 不为通过静态检查而删除必要的错误处理、兼容分支或可观测信息。
- 除门禁外，执行匹配的渲染、语法、单测或最小部署检查。
- 保留通用 Skill 对浏览器、依赖和外部访问的授权约束。

