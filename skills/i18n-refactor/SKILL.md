---
name: i18n-refactor
description: >-
  openFuyao 前端项目国际化中英双语改造技能。仅适用于社区前端技术栈（OpenInula/React 17+ + Vite + i18next + react-i18next）的项目——使用前必须先通过改造前评估确认技术栈匹配，不匹配则不应使用此技能。覆盖翻译文件架构设计、硬编码文案提取与替换、日期/UI库同步、翻译文件校验。当用户提到「国际化」「i18n」「双语改造」「英文版」「多语言支持」「翻译」「中英文切换」，或需要对现有项目添加第二语言支持时使用此技能。
---

# openFuyao前端项目国际化（i18n）改造

本技能用于将社区前端技术栈项目改造为中英双语项目。技术栈基准：**OpenInula（兼容 React 17） + Vite + i18next + react-i18next**。

> **重要**：本技能仅适用于上述技术栈。改造前必须先执行第 1 节的评估，若技术栈不匹配，告知用户并停止使用本技能。

---

## 时间获取约束

- 涉及时间展示相关文案校验、示例输出或需要填写当前时间时，必须通过命令获取准确当前时间（例如 `date '+%Y-%m-%d %H:%M:%S %Z'`），不要凭估计填写。

## 1. 改造前评估

### 1.1 技术栈匹配检查


| 检查项    | 要求                    | 匹配？           |
| ------ | --------------------- | ------------- |
| UI 框架  | OpenInula 或 React 17+ | 必须            |
| 构建工具   | Vite                  | 必须            |
| 翻译文件托管 | `public/` 目录静态托管      | 必须            |
| 日期库    | dayjs（若项目使用）          | 非必须，若有则参考 5.1 |


**若任一项"必须"不满足，告知用户当前技术栈不在本技能覆盖范围，停止后续步骤。**

### 1.2 项目现状踩点

确认技术栈匹配后，记录以下信息：


| 评估项    | 关键问题                               |
| ------ | ---------------------------------- |
| 路由     | 是否需要在 URL 中体现语言（如 `/en/xxx`）？推荐不体现 |
| UI 组件库 | 是否使用 Ant Design / 其他？需同步组件库国际化     |
| 翻译文件规模 | 预估命名空间数量，每个文件约 5~15KB              |


---

## 2. 技术栈搭建

### 2.1 安装依赖

```bash
npm install i18next react-i18next i18next-browser-languagedetector i18next-http-backend
```


| 包                                  | 作用                                |
| ---------------------------------- | --------------------------------- |
| `i18next`                          | 核心翻译引擎                            |
| `react-i18next`                    | React Hook（`useTranslation`）和 HOC |
| `i18next-browser-languagedetector` | 浏览器语言检测（localStorage / navigator） |
| `i18next-http-backend`             | 按需 HTTP 加载翻译文件                    |


### 2.2 目录结构

```
src/
└── i18n/
    ├── config.js        # 集中配置常量
    ├── index.js         # i18next 初始化入口
    ├── utils.js         # 工具函数（changeLanguage / toggleLanguage / tWithFallback）
    └── dayjsSync.js     # 日期库语言同步（若项目用 dayjs）

public/
└── locales/             # 各语言完全一致的目录结构
    ├── zh-CN/
    │   ├── common.json
    │   ├── nav.json
    │   ├── <feature>.json   # 按业务模块划分
    │   └── ...
    └── en-US/
        ├── common.json
        ├── nav.json
        ├── <feature>.json
        └── ...
```

翻译文件必须放在 `public/` 下，直接静态托管，`i18next-http-backend` 通过 HTTP 按需加载。确保 Dockerfile 中导入了 `public/`。

### 2.3 配置文件 `src/i18n/config.js`

```js
export const i18nConfig = {
  fallbackLng: 'zh-CN',
  defaultNS: 'common',
  ns: ['common', 'nav', 'menu'],      // 仅首屏必需的 3~5 个
  supportedLngs: ['zh-CN', 'en-US'],

  interpolation: { escapeValue: true },

  detection: {
    order: ['localStorage', 'navigator'],
    caches: ['localStorage'],
    lookupLocalStorage: 'i18nextLng',
  },

  react: {
    useSuspense: false,               // 避免异步加载闪烁
    transKeepBasicHtmlNodesFor: ['br', 'strong', 'i', 'p'],
  },

  backend: {
    loadPath: '/locales/{{lng}}/{{ns}}.json',
    queryStringParams: { v: '1.0.0' },
  },

  missingKeyHandler: (lng, ns, key) => {
    if (import.meta.env?.MODE === 'development') {
      console.warn(`[i18n] Missing key: ${ns}:${key} (${lng})`);
    }
  },
};

export const languageOptions = [
  { code: 'zh-CN', name: '简体中文', shortName: '中' },
  { code: 'en-US', name: 'English',   shortName: 'EN' },
];
```

**关键设计决策**：

- `ns` 不要全量列出所有命名空间，只列首屏必需的 3~5 个。其余在业务代码中由 `useTranslation('namespace')` 触发按需加载
- `useSuspense: false` 必须设置，否则翻译加载期间组件会挂起
- `queryStringParams.v` 用于生产环境翻译文件缓存破坏

### 2.4 初始化入口 `src/i18n/index.js`

```js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpBackend from 'i18next-http-backend';
import { i18nConfig } from './config';
import { syncDayjsLocale } from './dayjsSync';

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({ ...i18nConfig })
  .then(() => syncDayjsLocale(i18n.language));

i18n.on('languageChanged', (lng) => syncDayjsLocale(lng));

export default i18n;
```

在 `App.jsx` 或 `main.jsx` 最顶部 `import '@/i18n';` 确保在所有组件渲染前完成初始化。

### 2.5 工具函数 `src/i18n/utils.js`

封装以下函数，避免业务代码直接操作 `i18n` 实例：

```js
import i18n from './index';

export const changeLanguage = (code) => {
  i18n.changeLanguage(code);
  localStorage.setItem('i18nextLng', code);
};

export const getCurrentLanguage = () => i18n.language || 'zh-CN';

export const tWithFallback = (key, fallback, options = {}) => {
  const result = i18n.t(key, options);
  return result === key ? fallback : result;
};
```

---

## 3. 翻译文件架构设计

### 3.1 命名空间划分原则

按 **业务领域**（而非页面路径）划分。判断标准：一组文案是否服务于同一个业务概念。


| 命名空间        | 适用范围 | 典型内容                                          |
| ----------- | ---- | --------------------------------------------- |
| `common`    | 全局复用 | 按钮文案、通用名词、状态标签、错误提示、确认弹窗                      |
| `nav`       | 顶部导航 | 导航栏标签、命名空间选择器                                 |
| `menu`      | 侧边菜单 | 菜单层级与节点名称                                     |
| `<feature>` | 业务模块 | 如 `workload`、`storage`、`network`、`monitoring` |


**反例**：不要创建 `pages-dashboard`、`components-table` 这种按页面/组件划分的命名空间——页面重构后 namespace 就废了。

### 3.2 Key 命名规范

使用嵌套对象，不要用扁平 key：

```json
// 正确
{ "actions": { "save": "保存" } }

// 错误
{ "actions.save": "保存" }
```

Key 短且语义明确，按语义分组：`actions.*`（操作）、`status.*`（状态）、`error.*`（错误）、`common.*`（通用名词）、`modal.*`（弹窗）、`validation.*`（校验）。

### 3.3 JSON 结构示例

两项一行的精简写法，避免模板歧义：

```jsonc
// zh-CN/common.json
{
  "actions": {
    "confirm": "确认",
    "cancel": "取消",
    "save": "保存",
    "delete": "删除"
  },
  "status": {
    "running": "运行中",
    "failed": "失败"
  },
  "common": {
    "name": "名称",
    "status": "状态"
  },
  "error": {
    "pageNotFound": "页面未找到",
    "podNotFound": "未找到Pod {{name}}。"
  }
}
```

```jsonc
// en-US/common.json — key 结构严格一致
{
  "actions": {
    "confirm": "Confirm",
    "cancel": "Cancel",
    "save": "Save",
    "delete": "Delete"
  },
  "status": {
    "running": "Running",
    "failed": "Failed"
  },
  "common": {
    "name": "Name",
    "status": "Status"
  },
  "error": {
    "pageNotFound": "Page Not Found",
    "podNotFound": "Pod {{name}} is not found."
  }
}
```

两种语言 JSON 的 **key 结构必须严格镜像**，只替换 value。

### 3.4 翻译文案质量规范

#### 术语一致性

- 同一概念全文统一译法。先在 `common.json` 中定好核心术语，业务模块引用同一 key，避免同一英文在不同页面出现多种中文译法
- 专用名词（产品名、技术名）保持一致的写法，不随意缩写或变体。产品名/品牌名大小写以品牌方为准
- 若项目涉及后端 API 字段（如 `Ready`、`MemoryPressure`），直接展示时英文与后端一致；做业务化标签时，在注释或 key 中说明对应关系，避免排障时对不上

#### 状态与语义

- 状态值（如 `True` / `False` / `Unknown`）的语义依赖上下文，**禁止简单二元翻译**（如 `False` 一律译为"失败"）。须根据该状态的实际含义确定译法
- 业务归纳类文案（如"空闲 / 繁忙 / 其他"）须与后端或 `utils` 中判定逻辑对齐，中英文使用同一套分类

#### 复数与列表

- 英文注意单复数差异。若有 `one` / `other` 需求，用 i18next 的 plural forms（`_one` / `_other` 后缀），不要手写 `count > 1 ? '...' : '...'`
- 枚举列表：中英文各自使用自然的标点（中文顿号、英文逗号），不要硬套

#### 单位与格式

- 技术单位（如 `m`、`Mi`、`Gi`、`ms`）保持与后端一致，不要随意换算成小数或改变单位
- 日期、时间格式由 dayjs 等库按当前语言动态格式化，**禁止**将格式化后的字符串写死在 JSON 中

#### 错误与审计类文案

- 来自后端 API 的 `message` / `reason` 字段通常为英文原文——若页面仅做展示，不要硬塞进中文 key
- 若需要对后端消息做用户可读映射，区分两种层级：后端原始值（展示用）和用户可读摘要（映射后），并在 key 命名上体现区别（如 `errorRaw` vs `errorSummary`）
- 权限、准入、配额类提示避免模糊的"无权限"，区分具体错误类型（`Forbidden` / `NotFound` / `Quota exceeded`），与后端 code 对齐

#### 英文书写规范

- 标题/标签使用 Title Case 或 Sentence case，同一页面统一
- 正文英文使用 Sentence case；不使用全大写（`ALL CAPS`），除非是约定俗成的缩写（如 `CPU`、`JSON`）
- 标点后加空格（英文逗号、句号后空格）；中英文标点不混用
- 用户可见文本中不使用含混缩写（如 `mgmt`、`cfg`），除非全局词汇表已收录
- 不在译文末尾随意加英文句号（标题、表头、按钮文案通常不加句号）

#### 不可翻译的内容

- API 资源类型名（如 `Deployment`、`StatefulSet`）、字段名保持原文，不翻译
- 代码层面的标识符、路径、命令行示例保持原文
- 若确实需要翻译某个专用名，团队先定词汇表，全文统一

---

## 4. 代码改造——硬编码中文替换

### 4.1 组件改造模式

```jsx
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { t } = useTranslation('workload');

  return (
    <div>
      {/* 改造前：<h1>工作负载</h1> */}
      <h1>{t('module.title')}</h1>

      {/* 改造前：<Button>创建</Button> */}
      <Button>{t('actions.create', { ns: 'common' })}</Button>
    </div>
  );
}
```

### 4.2 三种取值方式


| 场景             | 写法                                                              |
| -------------- | --------------------------------------------------------------- |
| 默认命名空间内取值      | `t('module.title')`                                             |
| 跨命名空间取值        | `t('actions.save', { ns: 'common' })`                           |
| 多命名空间查找（按数组顺序） | `useTranslation(['workload', 'common'])` 然后 `t('actions.save')` |


### 4.3 带变量的插值

代码调用与 JSON 字段须配套：

```jsx
// 代码中调用
t('paginationTotal', { total: 100 });
t('browserServerTimeDiff', { time: 15 });
```

```jsonc
// 对应 JSON 中的字段
{
  "paginationTotal": "共 {{total}} 条",
  "browserServerTimeDiff": "浏览器与服务器时间存在{{time}}秒差异"
}
```

### 4.4 带 HTML 标签的文案

已在 `config.js` 的 `transKeepBasicHtmlNodesFor` 中声明允许的标签：

```jsx
import { Trans } from 'react-i18next';

<Trans i18nKey="deleteModal.understand" />
```

```jsonc
// 对应 JSON
{
  "deleteModal": {
    "understand": "已了解<strong>删除</strong>操作无法恢复"
  }
}
```

### 4.5 useMemo 中的翻译——表格列、表单规则等

表格 `columns`、表单校验 `rules`、下拉 `options` 等通常通过 `useMemo` 定义。必须将 `t`, `i18n.language`放入依赖数组，否则切换语言时这些值不会更新：

```jsx
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

function WorkloadList() {
  const { t, i18n } = useTranslation('workload');

  // 正确：t 在依赖数组中，语言切换时列名会更新
  const columns = useMemo(() => [
    { key: 'name', title: t('pod.name') },
    { key: 'status', title: t('pod.status') },
    { key: 'node', title: t('pod.node') },
  ], [t, i18n.language]);

  // 错误：缺少 t 依赖，切换语言后列名不会变化
  // const columns = useMemo(() => [...], []);

  return <Table columns={columns} />;
}
```

**原理**：`useTranslation` 返回的 `t` 函数在语言切换时会变为新的引用，`useMemo` 依赖 `[t]` 保证重建。

**同时依赖其他状态时**，将 `t` 一并加入：

```jsx
const columns = useMemo(() => [
  { key: 'name', title: t('pod.name') },
  { key: 'status', title: t('pod.status') },
], [t, currentNamespace]);
```

### 4.6 最容易遗漏的位置

逐项检查以下位置：

- 路由标题、面包屑
- `document.title`
- 图表 `legend` / `axis` / `tooltip`（ECharts 配置对象中的字符串）
- `Modal.confirm`、`message.success`、`notification.error` 的命令式调用
- 空状态组件（无数据、无权限、404 页面文案）
- 导出文件名 / CSV 列名
- `constants.js` 或 `enums.js` 中的 label 映射
- 表单校验 `rules` 的 `message` 字段
- 表格 `columns` 的 `title` 字段
- `Input`、`Select` 的 `placeholder` 属性

### 4.7 改造顺序

自上而下，先全局后局部：

1. 先改 `common.json`（按钮、状态、错误提示等全局复用文案）
2. 再改 `nav.json` + `menu.json`（导航和菜单）
3. 然后按业务模块逐个推进
4. 每个模块改造完立即做中英文切换验证

---

## 5. 外部库同步

### 5.1 日期库（dayjs）

```js
// src/i18n/dayjsSync.js
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import 'dayjs/locale/en';

export function getDayjsLocaleForI18nLng(lng) {
  if (!lng || typeof lng !== 'string') return 'zh-cn';
  const lower = lng.toLowerCase();
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  return 'zh-cn';
}

export function syncDayjsLocale(lng) {
  dayjs.locale(getDayjsLocaleForI18nLng(lng));
}
```

在 i18n 初始化后和 `languageChanged` 事件中调用 `syncDayjsLocale`（已在 2.4 节 index.js 中集成）。

### 5.2 UI 组件库（Ant Design）

```jsx
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import enUS from 'antd/locale/en_US';
import { useTranslation } from 'react-i18next';

function App() {
  const { i18n } = useTranslation();
  const antdLocale = i18n.language === 'zh-CN' ? zhCN : enUS;

  return (
    <ConfigProvider locale={antdLocale}>
      {/* children */}
    </ConfigProvider>
  );
}
```

### 5.3 HTML `<title>` 和 `<meta>`

```jsx
useEffect(() => {
  document.title = t('nav.siteTitle', { ns: 'nav' });
}, [i18n.language]);
```

---

## 6. 翻译文件验证方法

### 6.1 验证策略

1. 每新建、修改一个 namespace JSON，立即执行 6.2 JSON 格式校验
2. 业务模块改造完毕后，执行 6.3 key 对称性检查：`node scripts/check-i18n-keys.js`
3. 业务模块改造完毕后，可选执行 6.4 Playwright MCP 页面检视，

### 6.2 JSON 格式校验

每个翻译 JSON 文件必须首先是合法的 JSON。验证方法：

```bash
# 单个文件
python3 -c "import json; json.load(open('public/locales/zh-CN/common.json'))" && echo "OK"

# 批量校验所有翻译文件
find public/locales -name "*.json" -exec sh -c '
  python3 -c "import json; json.load(open(\"$1\"))" 2>&1 || echo "INVALID: $1"
' _ {} \;
```

JSON 格式错误（多余逗号、未转义引号、注释）会导致该命名空间加载静默失败，翻译回退到 key 本身。

### 6.3 Key 对称性校验

检查 zh-CN 和 en-US 的 key 结构是否一致。执行项目资产 `scripts/check-i18n-keys.js` 。

### 6.4 可选：Playwright MCP 页面检视

改造完成后，可借助 Playwright MCP 对关键页面进行可视化检视，确认翻译生效且 UI 无溢出：

1. 打开浏览器：`mcp__playwright__browser_navigate` 到目标页面 URL
2. 在中文环境截图：`mcp__playwright__browser_take_screenshot` 保留中文参考
3. 切换语言：`mcp__playwright__browser_evaluate` 执行 `localStorage.setItem('i18nextLng', 'en-US'); location.reload();`
4. 在英文环境截图：与中文截图对照，检查：
  - 页面是否有未翻译的 key 裸奔（显示为 `some.nested.key` 路径字符串）
  - 英文文本是否超出容器边界（英文通常比中文长 30%~50%）
  - 日期格式是否变为英文
  - Ant Design 组件（表格、分页、弹窗）是否切换为英文

无需对所有页面重复此流程；选取一个典型列表页和一个典型详情页作为抽样即可。

---

## 7. PR / Code Review 检查清单

- 所有新增/修改的文案均有 **zh-CN + en-US** 双语
- `public/locales/zh-CN/` 和 `public/locales/en-US/` 文件 **key 结构严格一致**
- JSON 格式合法（无多余逗号、无注释）
- 新增命名空间时，`config.js` 的 `ns` 数组不需添加（首屏必需的除外）
- 组件中使用了 `useTranslation` 而非直接 `import i18n`
- 插值句子在中英文下**语序自然**
- **无**在业务代码中拼接多个 `t()` 组成完整句子
- 图表 legend/axis/tooltip、表单校验 message、Modal 按钮文案 **已覆盖**
- 切换语言后无 UI 错位（英文通常比中文长 30%~50%）

---

## 8. 反模式（必须避免）

1. **拼接多个 `t()` 组成一句台词**——错误：`t('prefix') + name + t('suffix')`，正确：`t('messageTemplate', { name })`
2. **同一语义不同 key 或不同译文**——统一用 `actions.save`，全文一致
3. **仅改一种语言 JSON**——改 `zh-CN` 必须同步改 `en-US` 的 key 结构
4. **用英文句子做 key**——错误：`"pleaseInputYourUsername"`，正确：`"validation.usernameRequired"`
5. **依赖 `fallbackLng` 掩盖漏翻**——`missingKeyHandler` 的 warn 必须清零
6. **全量列出所有 ns**——首屏同时请求全部翻译文件，拖慢加载
7. **切换语言后 `window.location.reload()`**——`changeLanguage` 自动触发重渲染，不需要整页刷新
8. **将后端技术字段直接当作用户可读标题**——API 返回的 `kind`、`status`、`reason` 原值若为英文且无映射，用户看到的是技术字段而非可读文案
9. **依赖 `defaultValue` 或 fallback 长期顶替缺失 key**——`t('someKey', { defaultValue: '中文兜底' })` 会在生产环境静默降级，掩盖漏翻

---

## 9. 与项目已有体系对接

改造过程中遵循以下原则：

- 复用已有的 `src/i18n/config.js` 中 `detection`、`backend`、`react` 配置，不改动不需要改的参数
- 新增命名空间前先确认 `public/locales/` 下是否已有同名文件
- 工具函数（`changeLanguage`、`tWithFallback` 等）若已存在则直接引用，不重复实现
- 日期库同步若已有 `dayjsSync.js`，新代码中复用
- 保持与现有 `useTranslation` 调用模式一致

