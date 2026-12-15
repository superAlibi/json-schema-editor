# Spec: Controllable root schema type

RFC 2119 keywords apply. Complements [ADR-0006](../adr/0006-root-schema-type-control.md).

## 1. Core API

1. `@jse-editor/core` MUST export `getRootType(schema, enableEnumType?)` that returns the same `EditorFieldType` as `deriveEditorFieldType` for the root schema.
2. `@jse-editor/core` MUST export `applyRootType(schema, nextType)` that returns the schema produced by `convertFieldType(schema, nextType)`.
3. `@jse-editor/core` MUST export `resolveRootTypeControl(schema, rootType?, options?)`:
   - When `rootType` is `undefined`, the result schema MUST be the input schema and `rootType` MUST be `getRootType(schema, …)`.
   - When `rootType` is set and equals the derived type, the result schema MUST be the input schema (no convert).
   - When `rootType` is set and differs from the derived type, the result schema MUST be `applyRootType(schema, rootType)` and `didConvert` MUST be `true`.
4. `createSchemaStore` MUST expose `setRootType(nextType, options?)` that commits `applyRootType` only when the derived root type would change.

## 2. Framework hosts

5. Vue `JsonSchemaEditor` and standalone `SchemaVisualEditor` MUST accept optional `rootType?: EditorFieldType` and emit `update:rootType` whenever the committed root schema's derived type changes (including after `update:schema`).
6. React `JsonSchemaEditor` and standalone `SchemaVisualEditor` MUST accept optional `rootType?: EditorFieldType` and call `onRootTypeChange` with the same semantics as Vue §5.
7. When a controlled `rootType` prop is present, hosts MUST apply `resolveRootTypeControl` (or equivalent store `setRootType`) so the store schema matches that type before / alongside schema prop sync.
8. Hosts MUST NOT require a built-in toolbar root-type picker; external UI MAY bind to `rootType` / events.

## 3. Visual editing

9. When the effective root `EditorFieldType` is `"object"`, the visual editor MUST keep the object property-list / add-field UX.
10. When the effective root type is any other `EditorFieldType`, the visual editor MUST render the root type panel (`TypeEditor` / registry `typePanel`) for path `[]`, and updates MUST replace the root schema (e.g. `replaceSchema`).
11. Unless `hidePropertyMeta` suppresses property identity chrome, Vue and React `SchemaVisualEditor` MUST expose root-level `schema.title` and `schema.description` editors (same trim / clear semantics as property rows) above the property list or root type panel.
12. Root type-panel updates (path `[]`) MUST preserve existing root `title` / `description` owned by that meta UI.
13. `applyRootType` / `convertFieldType` MUST preserve existing `title` and `description` when converting the root (or a property) to another editor field type.

## Examples

```ts
import { applyRootType, getRootType, resolveRootTypeControl } from "@jse-editor/core";

getRootType({ type: "object", properties: {} }); // "object"
applyRootType({ type: "object", properties: { a: { type: "string" } } }, "array");
// → { type: "array", items: { type: "string" } }

resolveRootTypeControl({ type: "object", properties: {} }, "string");
// → { schema: { type: "string" }, rootType: "string", didConvert: true }
```

```vue
<JsonSchemaEditor
  :schema="schema"
  :root-type="rootType"
  @update:schema="schema = $event"
  @update:root-type="rootType = $event"
/>
```
