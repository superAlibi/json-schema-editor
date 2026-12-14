# `@jse-editor/react`

React **framework bindings** for the JSON Schema editor: schema store Context, renderer registry wiring, property expand state, i18n injection, and path hooks.

**No built-in editable UI.** Ship a renderer set from [`@jse-editor/react-shadcn`](../react-shadcn) (shadcn/ui) or register your own `EditorRendererEntry[]` (JSON Forms–style split; see ADR-0008).

## Install

```bash
pnpm add @jse-editor/react @jse-editor/react-shadcn react react-dom
```

Typical apps import the editor from `@jse-editor/react-shadcn` (which depends on this package).

```ts
import {
  createReactSchemaStore,
  SchemaStoreProvider,
  EditorRenderersProvider,
  useSchemaAtPath,
} from "@jse-editor/react";
```

Full guide: [`docs/usage.md`](../../docs/usage.md).
