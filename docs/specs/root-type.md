# Spec: Controllable root schema type

RFC 2119 keywords apply. Complements [ADR-0006](../adr/0006-root-schema-type-control.md).

## 1. Core API

1. `@jse-editor/core` MUST export `getRootType(schema, enableEnumType?)` that returns the same `EditorFieldType` as `deriveEditorFieldType` for the root schema.
2. `@jse-editor/core` MUST export `applyRootType(schema, nextType)` that returns the schema produced by `convertFieldType(schema, nextType)`.
3. `@jse-editor/core` MUST export `resolveRootTypeControl(schema, rootType?, options?)`:
   - When `rootType` is `undefined`, the result schema MUST be the input schema and `rootType` MUST be `getRootType(schema, …)`.
   - When `rootType` is set and equals the derived type, the result schema MUST be the input schema (no convert).
   - When `rootType` is set and differs from the derived type, the result schema MUST be `applyRootType(schema, rootType)` and `didConvert` MUST be `true`.
   - When `options.title` / `options.description` are defined, the result MUST also apply `applyRootIdentity` and set `didApplyIdentity` accordingly.
4. `@jse-editor/core` MUST export `applyRootIdentity(schema, { title?, description? })` for seeding root identity keywords (`undefined` leaves alone; empty/whitespace clears).
5. `createSchemaStore` MUST expose `setRootType(nextType, options?)` that commits `applyRootType` only when the derived root type would change.

## 2. Framework hosts

6. Vue `JsonSchemaEditor` and standalone `SchemaVisualEditor` MUST accept optional `rootType?: EditorFieldType` and emit `update:rootType` whenever the committed root schema's derived type changes (including after `update:schema`).
7. React `JsonSchemaEditor` and standalone `SchemaVisualEditor` MUST accept optional `rootType?: EditorFieldType` and call `onRootTypeChange` with the same semantics as Vue §6.
8. When a controlled `rootType` prop is present, hosts MUST apply `resolveRootTypeControl` (or equivalent store `setRootType`) so the store schema matches that type before / alongside schema prop sync.
9. `SchemaVisualEditor` MUST expose a root-type selector in the visual toolbar (`.jse-toolbar` / `[data-jse-visual-toolbar]`), wired through the `typeSelector` registry slot and `store.setRootType` (see [ADR-0009](../adr/0009-root-type-toolbar-selector.md)). External UI MAY still bind to `rootType` / events.
10. When hosted inside `JsonSchemaEditor`, the left visual toolbar MUST also carry the shell title and optional fullscreen control (single row). The right JSON panel toolbar MUST remain independent.

## 3. Visual editing

10. When the effective root `EditorFieldType` is `"object"`, the visual editor MUST keep the object property-list / add-field UX.
11. When the effective root type is any other `EditorFieldType`, the visual editor MUST render the root type panel (`TypeEditor` / registry `typePanel`) for path `[]`, and updates MUST replace the root schema (e.g. `replaceSchema`).
12. Unless `hidePropertyMeta` suppresses property identity chrome, Vue and React `SchemaVisualEditor` MUST expose root-level `schema.title` and `schema.description` editors (same trim / clear semantics as property rows) above the property list or root type panel.
13. Root type-panel updates (path `[]`) MUST preserve existing root `title` / `description` owned by that meta UI.
14. `applyRootType` / `convertFieldType` MUST preserve existing `title` and `description` when converting the root (or a property) to another editor field type.
15. Vue/React `JsonSchemaEditor` and standalone `SchemaVisualEditor` MUST accept optional `title` / `description` props as **one-shot seeds** applied when the schema store is created (via `applyRootIdentity` / `resolveRootTypeControl`). Hosts MUST NOT treat these props as continuous read-only control; later edits happen through the root meta UI (or JSON panel). Schema prop sync MUST use `retainRootIdentity` (or equivalent) so seeded/edited root identity is not wiped before the host round-trips `update:schema`.
16. `@jse-editor/core` MUST export `retainRootIdentity(incoming, current)` for that sync path.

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
