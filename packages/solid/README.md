# `@jse/solid` (reserved)

Future SolidJS adapter reusing `@jse/core` + `@jse/ui-schema`.

Planned shape:

- Wrap `createSchemaStore` with signals + `store.subscribe`.
- Provide renderer entries + host-owned `editorUiSchema` via context; render with `<Dynamic>`.
- Reuse `--jse-*` tokens / Tailwind preset.
