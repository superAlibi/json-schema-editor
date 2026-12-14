# `@jse-editor/react-shadcn`

shadcn/ui–styled **renderer set** and `JsonSchemaEditor` for React. Depends on [`@jse-editor/react`](../react) (framework / context only).

## Install

```bash
pnpm add @jse-editor/react @jse-editor/react-shadcn react react-dom
```

```tsx
import { useState } from "react";
import { JsonSchemaEditor, type JSONSchema } from "@jse-editor/react-shadcn";
import "@jse-editor/react-shadcn/styles.css";

export function App() {
  const [schema, setSchema] = useState<JSONSchema>({ type: "object", properties: {} });
  return <JsonSchemaEditor schema={schema} onSchemaChange={setSchema} />;
}
```

## Layout

- Framework wiring: `@jse-editor/react` (store, registry Context, hooks)
- This package: default rank-1 renderers, type panels, primitives, editor chrome, shadcn tokens

See [ADR-0008](../../docs/adr/0008-framework-bindings-no-builtin-ui.md) and [`docs/usage.md`](../../docs/usage.md).
