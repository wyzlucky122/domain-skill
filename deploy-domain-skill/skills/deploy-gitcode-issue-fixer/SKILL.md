---
name: deploy-gitcode-issue-fixer
description: 分析并修复 openFuyao 安装部署领域的 GitCode Issue，在通用 gitcode-issue-fixer 基础上增加环境画像、生命周期定位、Failure Mode 召回、证据分级、升级回滚影响和领域验证闭环。用户要求解决安装、部署、扩缩容或升级问题单时使用。
---

# Deploy GitCode Issue Fixer

## 组合

1. 完整读取 `../../../skills/gitcode-issue-fixer/SKILL.md`，保留其 Issue 拉取、评论授权、最小修复、提交、PR 和评审门禁。
2. 读取 `../../knowledge-pack/workflows/skill-composition.md`、`../../knowledge-pack/workflows/issue-diagnosis.md` 和 `../../knowledge-pack/rules/evidence-policy.md`。
3. 按症状、范围和排除条件检索 `../../knowledge-pack/failure-modes/`。

## 领域扩展

- 在定位前建立版本、部署模式、架构、操作系统、网络、存储、镜像源及关键配置画像。
- 区分报错组件、失败对象和根因组件，用最小实验排除竞争性根因。
- Failure Mode 只用于召回；必须用日志、状态、配置、代码或复现验证。
- 修复分析必须包含幂等、失败恢复、兼容性及适用的升级回滚影响。
- 验证原症状、主路径、重复执行和受影响部署模式，并记录残余风险。
