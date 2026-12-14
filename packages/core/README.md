# `@jse-editor/core`

Framework-agnostic JSON Schema domain for the JSE monorepo: types, immutable operations, observable store, inference, Ajv validation, and i18n (`en` / `zh`).

## Dual-mode field types

`EditorFieldType = SchemaType | "enum" | "oneOf" | "anyOf" | "allOf"`.

| UI type | Meaning |
| --- | --- |
| `enum` | Product **Choice**: labeled `oneOf` of `{ const, title?, description? }`. Not the bare JSON Schema `enum` keyword as the product main path (legacy `enum` is still read-compatible). |
| `oneOf` / `anyOf` / `allOf` | True **combinators** (arbitrary branch schemas), aligned with jsonjoy-builder defaults. |

Helpers live mainly in `schema/oneOf.ts`: `deriveEditorFieldType`, `isLabeledChoiceOneOf`, `convertFieldType`, `DEFAULT_COMBINATOR_SCHEMAS`, etc. Gate Choice with `enableEnumType` (consumed by Vue).

Root schema type control (ADR-0006): `getRootType`, `applyRootType`, `resolveRootTypeControl`, and `SchemaStore.setRootType`. Framework bindings expose a `rootType` prop; they do not own the convert logic.

## Install / use

```ts
import {
  createSchemaStore,
  deriveEditorFieldType,
  getRootType,
  applyRootType,
  createFieldSchema,
  en,
  zh,
} from "@jse-editor/core";
```

See root [`README.md`](../../README.md), [`docs/usage.md`](../../docs/usage.md), and [`docs/architecture.md`](../../docs/architecture.md).
