export type ShellLocale = "zh" | "en";

export type ShellMessages = {
  documentTitle: string;
  appTitle: string;
  appSubtitle: string;
  themeAria: string;
  themeLight: string;
  themeDark: string;
  themeIndigo: string;
  themeEmerald: string;
  themeShadcn: string;
  themeNuxtui: string;
  inferFromJson: string;
  validateJson: string;
  tabSchema: string;
  tabUiLoop: string;
  tabPreview: string;
  customKeyInput: string;
  customOneOfInput: string;
  customTypeSelector: string;
  closedLoopBanner: string;
  stepATitle: string;
  extractMerge: string;
  extractorDiagnostics: string;
  stepBTitle: string;
  inspectManifest: string;
  previewTitle: string;
  previewFields: string;
  previewEmpty: string;
  batchDictionaryImport: string;
};

const zh: ShellMessages = {
  documentTitle: "JSE Playground — 可扩展 JSON Schema 编辑器",
  appTitle: "@jse Monorepo Playground",
  appSubtitle: "数据 Schema（@jse/core）· UI 定义 & propsSchema（@jse/ui-schema）· Vue 3 视图（@jse/vue）",
  themeAria: "主题预设",
  themeLight: "主题：默认浅色",
  themeDark: "主题：深色",
  themeIndigo: "主题：Indigo Tailwind",
  themeEmerald: "主题：Emerald Tailwind",
  themeShadcn: "主题：shadcn 键名/标题输入",
  themeNuxtui: "主题：Nuxt UI 键名/标题输入",
  inferFromJson: "从 JSON 推断",
  validateJson: "校验 JSON",
  tabSchema: "1. Schema 编辑器（数据 Schema）",
  tabUiLoop: "2. UI 定义 & propsSchema 闭环",
  tabPreview: "3. 实时表单预览（Zero-Storybook）",
  customKeyInput: "自定义 keyInput",
  customOneOfInput: "自定义 oneOfInput（25 项批量）",
  customTypeSelector: "自定义 typeSelector",
  closedLoopBanner:
    "闭环 Meta 演示：左侧是 DictKeySelect 的「选项说明书」propsSchema（初始已带 prefix / catalogGroup / allowCustom 示例字段，不是空 Schema）。可继续手改，或点「运行时提取并合并」从组件 props 合并出更多项（如 placeholder）。右侧用这份说明书校验各路径的 ui:options。切回 Tab 1 即可看到控件行为变化。",
  stepATitle: "步骤 A：编辑 DictKeySelect.propsSchema（含示例字段）",
  extractMerge: "运行时提取并合并",
  extractorDiagnostics: "提取诊断",
  stepBTitle: "步骤 B：配置 EditorUiSchema（由实时 propsSchema 校验）",
  inspectManifest: "查看反编译的纯 JSON 组件清单 & EditorUiSchema",
  previewTitle: "实时表单预览（Props / JSON Schema 驱动）",
  previewFields: "个字段",
  previewEmpty: "在 Schema 编辑器中添加顶层属性后，可在此预览交互表单。",
  batchDictionaryImport: "批量字典导入：",
};

const en: ShellMessages = {
  documentTitle: "JSE Playground — Extensible JSON Schema Editor",
  appTitle: "@jse Monorepo Playground",
  appSubtitle: "Data Schema (@jse/core) · UI Definition & propsSchema (@jse/ui-schema) · Vue 3 View (@jse/vue)",
  themeAria: "Theme preset",
  themeLight: "Theme: Default Light",
  themeDark: "Theme: Dark",
  themeIndigo: "Theme: Indigo Tailwind",
  themeEmerald: "Theme: Emerald Tailwind",
  themeShadcn: "Theme: shadcn key/title inputs",
  themeNuxtui: "Theme: Nuxt UI key/title inputs",
  inferFromJson: "Infer from JSON",
  validateJson: "Validate JSON",
  tabSchema: "1. Schema Editor (Data Schema)",
  tabUiLoop: "2. UI Definition & propsSchema Closed Loop",
  tabPreview: "3. Live Form Preview (Zero-Storybook)",
  customKeyInput: "Custom keyInput",
  customOneOfInput: "Custom oneOfInput (25-item batch)",
  customTypeSelector: "Custom typeSelector",
  closedLoopBanner:
    "Closed-Loop Meta Demo: The left pane edits DictKeySelect's propsSchema (it starts with sample fields prefix / catalogGroup / allowCustom — not an empty schema). Edit by hand, or click Extract & Merge to pull more props from the component (e.g. placeholder). The right pane validates each path's ui:options against that propsSchema. Switch back to Tab 1 to see control behavior update.",
  stepATitle: "Step A: Edit DictKeySelect.propsSchema (includes sample fields)",
  extractMerge: "Extract via Vue Runtime Extractor & Merge",
  extractorDiagnostics: "Extractor diagnostics",
  stepBTitle: "Step B: Configure EditorUiSchema (Validated by live propsSchema)",
  inspectManifest: "Inspect Decompiled Pure-JSON Component Manifest & EditorUiSchema",
  previewTitle: "Live Form Preview (Props/JSON Schema Driven)",
  previewFields: "fields",
  previewEmpty: "Add top-level properties in the Schema Editor to preview an interactive form here.",
  batchDictionaryImport: "Batch Dictionary Import:",
};

export const shellMessages: Record<ShellLocale, ShellMessages> = { zh, en };

export const PLAYGROUND_LOCALE_KEY = "jse-playground-locale" as const;
