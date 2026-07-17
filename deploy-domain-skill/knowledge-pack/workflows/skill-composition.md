# Skill 组合协议

每个 `deploy-*` Skill 必须按以下顺序执行：

1. 从领域 Skill 的 `SKILL.md` 出发，读取其中声明的通用 Skill 文件全文。
2. 保留通用 Skill 的步骤、停止点、授权要求、工具约束和输出契约。
3. 读取 `manifest.yaml`、本协议、`knowledge-routing.md` 与 `rules/evidence-policy.md`。
4. 识别任务涉及的生命周期、部署模式、组件、仓库、制品类型和版本范围。
5. 只加载路由命中的 Rules、Workflows、Knowledge 和 Failure Modes。
6. 将知识包内容作为候选知识，用任务现场证据进行验证。
7. 在通用 Skill 输出中补充领域范围、证据、影响阶段、修复或验证建议。

## 优先级

发生冲突时依次遵循：系统与用户指令、通用 Skill 的安全及授权门禁、领域 Skill 的任务扩展、Knowledge Pack。Knowledge Pack 不得降低通用 Skill 的安全要求，也不得替代用户明确决策。

## 缺失处理

- 找不到通用 Skill：停止执行并报告缺失路径，不能凭印象重建通用流程。
- 知识包没有相关条目：继续执行通用流程，并明确说明没有命中领域知识。
- 只有候选知识而无现场证据：标记为待验证线索，不得输出为已确认缺陷或事实。
