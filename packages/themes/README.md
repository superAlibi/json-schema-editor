# `@jse/themes` (Reserved)

Reserved for additional theme packs on `EditorThemePreset` (`tokens` + `classes` + `renderers[]`).

**Shipped:**
- [`@jse/vue-shadcn`](../vue-shadcn) — shadcn `keyInput` / `titleInput` (rank 2)
- [`@jse/vue-nuxtui`](../vue-nuxtui) — Nuxt UI-styled `keyInput` / `titleInput` (rank 2)

## Creating a Theme Pack

```ts
import { defineRendererEntry, isSlot, rankWith, type EditorThemePreset } from "@jse/ui-schema";
import type { Component } from "vue";
import { markRaw } from "vue";

export const enterpriseTheme: EditorThemePreset<Component> = {
  name: "enterprise",
  tokens: {
    "--jse-accent": "#2563eb",
  },
  classes: {
    root: "rounded-xl shadow-sm",
  },
  renderers: [
    defineRendererEntry({
      name: "enterpriseKey",
      renderer: markRaw(EnterpriseKeyInput),
      tester: rankWith(2, isSlot("keyInput")),
    }),
  ],
};
```

```vue
<JsonSchemaEditor :theme-preset="enterpriseTheme" />
```

See [ADR-0001](../../docs/adr/0001-jsonforms-style-renderer-registry.md) and [Spec](../../docs/specs/renderer-registry.md).
