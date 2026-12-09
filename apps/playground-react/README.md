# `@jse/playground-react`

Minimal React host for `@jse/react` (third-party style: page-owned state + custom renderer).

```bash
pnpm --filter @jse/playground-react dev
# → http://0.0.0.0:5174
```

This app demonstrates:

- `JsonSchemaEditor` with `schema` + `onSchemaChange`
- a custom `stringFormat` entry via `defineRendererEntry` / `rankWith` / `isSlot`

Full Vue demo surface remains in `@jse/playground`.
