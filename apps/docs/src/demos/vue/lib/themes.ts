import type { EditorThemePreset } from "@jse-editor/ui-schema";
import type { Component } from "vue";

/** Demo chrome presets on top of `@jse-editor/vue-nuxt` (Nuxt UI is the default skin). */
export type ThemeKey = "light" | "dark" | "indigo" | "emerald";

export const THEME_PRESETS: Record<ThemeKey, EditorThemePreset<Component>> = {
  light: {
    name: "default-light",
    classes: { root: "rounded-xl shadow-sm" },
  },
  dark: {
    name: "dark",
    tokens: {
      "--jse-bg": "#0f172a",
      "--jse-bg-subtle": "#1e293b",
      "--jse-bg-hover": "#334155",
      "--jse-fg": "#f1f5f9",
      "--jse-fg-muted": "#94a3b8",
      "--jse-border": "#334155",
      "--jse-accent": "#00dc82",
      "--jse-accent-fg": "#042f2e",
    },
    classes: { root: "rounded-xl shadow-lg" },
  },
  indigo: {
    name: "indigo-tailwind",
    tokens: {
      "--jse-accent": "#4f46e5",
      "--jse-primary": "#4f46e5",
      "--jse-border": "#c7d2fe",
      "--jse-bg-subtle": "#eef2ff",
    },
    classes: {
      root: "rounded-2xl shadow-md ring-1 ring-indigo-200",
      header: "bg-indigo-50/80",
    },
  },
  emerald: {
    name: "emerald-tailwind",
    tokens: {
      "--jse-accent": "#059669",
      "--jse-primary": "#059669",
      "--jse-border": "#a7f3d0",
      "--jse-bg-subtle": "#ecfdf5",
    },
    classes: {
      root: "rounded-2xl shadow-md ring-1 ring-emerald-200",
      header: "bg-emerald-50/80",
    },
  },
};
