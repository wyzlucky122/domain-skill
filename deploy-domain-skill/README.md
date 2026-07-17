# openFuyao 安装部署领域 Skills

本目录按以下组合模型组织安装部署领域能力：

```text
Deploy Skill = Generic Skill + Domain Extension + Domain Knowledge Pack
```

- `skills/`：与工作区 `skills/` 一一对应的安装部署领域 Skill，统一增加 `deploy-` 前缀。
- `knowledge-pack/`：所有 Deploy Skill 共享的规则、流程、故障模式、领域知识和模板。
- `tests/`：领域 Skill 与 Knowledge Pack 的场景测试。

领域 Skill 不复制通用 Skill。运行时先完整读取对应通用 Skill，再按领域 Skill 中的指令加载 Knowledge Pack。通用 Skill 的安全门禁、用户确认点和外部写入约束始终保留。

当前版本已从 `knowledge-development/raw-sources/incident-reports/` 生成首批可审阅草稿。Skill 直接扫描 `failure-modes/FM-*.md`，不依赖 Catalog；`catalog.yaml` 仅保留为后续可能生成的派生索引，不是知识事实来源。所有模型辅助生成内容在领域审核前保持 `draft`，只能作为候选知识，不能直接视为现场事实。

Incident Report 的逐行转换去向、合并关系和暂缓原因见 [`docs/incident-report-conversion.md`](docs/incident-report-conversion.md)。
