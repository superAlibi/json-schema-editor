# ADR-0004: i18n external control (locale + messages injection)

## Status

Accepted

## Context

编辑器 UI 文案已集中在 `@jse-editor/core` 的 `Translation` 目录（内置 `en` / `zh`），Vue / React 通过 `provideTranslation` / `TranslationProvider` 下发**完整** catalog。

集成方需要的是**可选的外部控制面**，而不是再引入一套完整 i18n 运行时（无 vue-i18n / react-intl 依赖）：

1. 按 `locale` 选内置（或已注册）语言包，缺省英文。
2. 用部分 `messages` **覆盖 / 扩展**键，不必抄全量 `Translation`。
3. 可在应用启动时 `registerLocale` 挂自定义语言包，之后只传 `locale`。
4. core 保持纯函数 / 类型；框架层只负责把解析结果放进 Context / provide。

现有「直接传入完整 `Translation`」仍可用，作为兼容路径。

## Options considered

- **A. 强制宿主接 vue-i18n / react-intl** — 增加运行时依赖与框架分叉。**否决**。
- **B. 仅导出完整 `en` / `zh`，宿主自行拼对象** — 已有；缺 locale 解析、注册与覆盖约定。**不足**。
- **C. core 解析层 + 可选注入（本决策）** — `resolveMessages` / `registerLocale` / 可选 `createTranslator`；Vue/React 以 props 或 Context 传入 `locale` + `messages`。**采纳**。
- **D. 立即把 `Translation` 缩成最小键集并删多余文案** — 破坏面大，与「先定接口」不符。**否决（本阶段）**；最小键集只作 Spec 契约文档。

## Decision

1. **`@jse-editor/core` 拥有文案目录与解析**：
   - 类型：`Translation`（全量 catalog）、`MessageKey`、`MessageOverrides`（`Partial<Translation>`）、`I18nConfig`（`locale?` + `messages?`）、`LocaleCode`。
   - 常量：`DEFAULT_LOCALE = "en"`；内置至少注册 `"en"`、`"zh"`。
   - 纯函数：
     - `registerLocale(locale, messages)` — 合并进该 locale 的 catalog（可覆盖已有键；未注册 locale 以 `en` 为底再合并）。
     - `resolveMessages(config?)` — `locale` 解析 catalog → 再叠 `messages`；缺省得到英文全量。
     - `createTranslator(config?)` — 返回 `(key, params?) => string`，对 `{name}` 占位做简单替换（非完整 ICU）。
     - `listRegisteredLocales()` — 只读枚举已注册 locale。
2. **不做完整 i18n 框架**：无命名空间、无复数规则、无异步加载、无依赖第三方 i18n 库。插值仅 `{param}`。
3. **Vue / React 注入形状（二选一或组合）**：
   - **Props（编辑器根）**：`locale?: string`、`messages?: MessageOverrides`；根组件内 `resolveMessages` 后 provide / Context。
   - **Context / provide（祖先）**：继续 `provideTranslation(catalog)` / `TranslationProvider`；推荐 `provideTranslation(resolveMessages({ locale, messages }))`。
   - Props 与祖先同时存在时：**编辑器根上的 `locale` / `messages` 解析结果优先**（仅影响该编辑器子树）。
4. **兼容**：仍可直接传入完整 `Translation`（如现有 `zh`）；与 `resolveMessages` 结果类型相同。
5. **最小键集**：Spec 列出宿主可依赖的**稳定最小键**（按钮、类型名、校验提示等）。全量 `Translation` 可继续增长；未列入最小集的键不保证跨版本语义稳定到同一程度。
6. **骨架优先**：本 ADR 落地以类型 + 纯函数 + 文档 / Spec 为主；UI 全量改读 `createTranslator`、缩减 catalog **不在本决策强制范围**。

## Rationale

- 与「无头 core + 框架适配器」一致：解析在 core，绑定在 vue/react。
- 可选注入降低接入成本：只改几个按钮文案时不必 fork 整包 `zh`。
- 明确不做完整框架，避免与宿主已有 i18n 抢控制权；宿主可把自家 `t()` 结果填进 `messages`。

## Consequences

- **更容易**：宿主用 `locale` + 部分 `messages`，或 `registerLocale('ja', …)` 后只切 locale。
- **更难**：部分覆盖时未提供的键仍显示底包语言（通常英文或已注册 locale），需文档说明合并顺序。
- **后续**：JsonSchemaEditor 根 props 接线；可选把默认组件逐步改为 `createTranslator`；bundless 发布形态见独立议题（JSE-35），本 ADR 不约束打包。

## Spec / follow-on

行为契约见 [`../specs/i18n.md`](../specs/i18n.md)。  
框架绑定范围见 [ADR-0003](./0003-framework-bindings-scope.md)。
