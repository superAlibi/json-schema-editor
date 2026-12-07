# `@jse/themes` (Reserved)

This directory is reserved for composable theme packs built on top of `@jse/ui-schema`'s `EditorThemePreset<TComponent>` contract (inspired by `@rjsf/antd`, `@rjsf/mui`, and `@rjsf/shadcn`).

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
      // Optional custom keyInput / oneOfInput / typeSelector widgets
    },
  },
};
```

Pass the theme pack directly via `<JsonSchemaEditor :theme-preset="enterpriseTheme" />`, or compose multiple presets with `mergeThemePresets(baseTheme, overrides)`.
