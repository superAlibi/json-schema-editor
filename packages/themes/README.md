# `@jse/themes` (Reserved)

This directory is reserved for additional composable theme packs built on top of `@jse/ui-schema`'s `EditorThemePreset<TComponent>` contract (inspired by `@rjsf/antd`, `@rjsf/mui`, and `@rjsf/shadcn`).

**Shipped theme packs:**
- [`@jse/vue-shadcn`](../vue-shadcn) — shadcn-styled `keyInput` + `titleInput`
- [`@jse/vue-nuxtui`](../vue-nuxtui) — Nuxt UI-styled `keyInput` + `titleInput`

## Creating a Theme Pack

A theme pack bundles three optional layers into a single portable object:

```ts
import type { Component } from "vue";
import type { EditorThemePreset } from "@jse/ui-schema";

export const enterpriseTheme: EditorThemePreset<Component> = {
  name: "enterprise",
  tokens: {
    "--jse-accent": "#2563eb",
    "--jse-bg": "#ffffff",
    "--jse-border": "#cbd5e1",
  },
  classes: {
    root: "rounded-xl shadow-sm",
    header: "bg-slate-50/80",
  },
  registry: {
    widgets: {
      // Optional custom keyInput / titleInput / oneOfInput / typeSelector widgets
    },
  },
};
```

Pass the theme pack directly via `<JsonSchemaEditor :theme-preset="enterpriseTheme" />`, or compose multiple presets with `mergeThemePresets(baseTheme, overrides)`.

For the shadcn verification pack:

```ts
import { shadcnEditorTheme } from "@jse/vue-shadcn";
import "@jse/vue-shadcn/styles.css";
```
