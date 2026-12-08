# `@jse/react` (reserved)

Future React 18/19 adapter reusing `@jse/core` + `@jse/ui-schema`.

Planned shape:

- Wrap `createSchemaStore` with `useSyncExternalStore`.
- Provide renderer entries via React context (slot + tester + rank; no path `editorUiSchema`).
- Reuse `--jse-*` tokens / Tailwind preset.
