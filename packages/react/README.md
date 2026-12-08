# `@jse/react` (reserved)

Future React 18/19 adapter reusing `@jse/core` + `@jse/ui-schema`.

Planned shape:

- Wrap `createSchemaStore` with `useSyncExternalStore`.
- Provide renderer entries + host-owned `editorUiSchema` via React context.
- Reuse `--jse-*` tokens / Tailwind preset.
