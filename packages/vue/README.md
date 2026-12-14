# `@jse/vue`

Vue 3 **framework bindings** for the JSON Schema editor: schema store provide/inject, renderer registry wiring, property expand state, i18n injection, and path hooks.

**No built-in editable UI.** Ship a renderer set from [`@jse/vue-nuxt`](../vue-nuxt) (Nuxt UI) or register your own `EditorRendererEntry[]` (JSON Forms–style split; see ADR-0008).

## Install

```bash
pnpm add @jse/vue @jse/vue-nuxt vue
```

Typical apps import the editor from `@jse/vue-nuxt` (which depends on this package). Use `@jse/vue` directly when you only need composables / host wiring.

```ts
import {
  createVueSchemaStore,
  provideSchemaStore,
  provideEditorRenderers,
  useSchemaAtPath,
} from "@jse/vue";
```

Full guide: [`docs/usage.md`](../../docs/usage.md).
