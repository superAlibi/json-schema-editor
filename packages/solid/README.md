# `@jse/solid` (reserved)

Future SolidJS adapter reusing `@jse/core` + `@jse/ui-schema`.

Planned shape:

- Wrap `createSchemaStore` with signals + `store.subscribe`.
- Provide renderer entries via context; render with `<Dynamic>` (slot + tester + rank; no path `editorUiSchema`).
- Reuse `--jse-*` tokens / Tailwind preset.
