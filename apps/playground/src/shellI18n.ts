import type { InjectionKey, Ref } from "vue";
import type { ThemeKey } from "./playground/themes.ts";

export type ShellLocale = "zh" | "en";

/** Shell chrome only — page demos keep their own copy. */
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
  tabSchema: string;
  tabKeyInput: string;
  tabPropertyLabel: string;
  tabEnumPanel: string;
  tabTypeSelector: string;
  tabTypePanel: string;
  tabStringFormats: string;
  tabPreview: string;
};

const zh: ShellMessages = {
  documentTitle: "JSE Playground — 可扩展 JSON Schema 编辑器",
  appTitle: "@jse Monorepo Playground",
  appSubtitle:
    "数据 Schema（@jse/core）· 自定义 renderer（@jse/ui-schema）· Vue 3 视图（@jse/vue）",
  themeAria: "主题预设",
  themeLight: "主题：默认浅色",
  themeDark: "主题：深色",
  themeIndigo: "主题：Indigo Tailwind",
  themeEmerald: "主题：Emerald Tailwind",
  themeShadcn: "主题：shadcn 键名/标题输入",
  themeNuxtui: "主题：Nuxt UI 键名/标题输入",
  tabSchema: "Schema 编辑器",
  tabKeyInput: "自定义 keyInput",
  tabPropertyLabel: "自定义 label",
  tabEnumPanel: "自定义 enum 面板",
  tabTypeSelector: "自定义 typeSelector",
  tabTypePanel: "自定义 typePanel",
  tabStringFormats: "自定义 stringFormats",
  tabPreview: "实时表单预览",
};

const en: ShellMessages = {
  documentTitle: "JSE Playground — Extensible JSON Schema Editor",
  appTitle: "@jse Monorepo Playground",
  appSubtitle:
    "Data Schema (@jse/core) · Custom renderers (@jse/ui-schema) · Vue 3 View (@jse/vue)",
  themeAria: "Theme preset",
  themeLight: "Theme: Default Light",
  themeDark: "Theme: Dark",
  themeIndigo: "Theme: Indigo Tailwind",
  themeEmerald: "Theme: Emerald Tailwind",
  themeShadcn: "Theme: shadcn key/title inputs",
  themeNuxtui: "Theme: Nuxt UI key/title inputs",
  tabSchema: "Schema Editor",
  tabKeyInput: "Custom keyInput",
  tabPropertyLabel: "Custom label",
  tabEnumPanel: "Custom enum typePanel",
  tabTypeSelector: "Custom typeSelector",
  tabTypePanel: "Custom typePanel",
  tabStringFormats: "Custom stringFormats",
  tabPreview: "Live Form Preview",
};

export const shellMessages: Record<ShellLocale, ShellMessages> = { zh, en };

export const PLAYGROUND_LOCALE_KEY: InjectionKey<Ref<ShellLocale>> =
  Symbol("jse-playground-locale");
export const PLAYGROUND_THEME_KEY: InjectionKey<Ref<ThemeKey>> = Symbol("jse-playground-theme");
