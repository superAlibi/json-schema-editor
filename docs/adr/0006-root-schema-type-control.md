# ADR-0006: Controllable root schema type in `@jse-editor/core`

## Status

Accepted

## Context

`JsonSchemaEditor` / `SchemaVisualEditor` historically assume a root **object** schema and edit its `properties`. Integrators also need to **define or switch the root JSON Schema type** (e.g. root `array`, `string`, combinator, `$ref`) from the host via props, without baking a type picker into the editor toolbar.

Logic for reading / converting field types already lives in `@jse-editor/core` (`deriveEditorFieldType`, `convertFieldType`). Putting root-type control only on `@jse-editor/vue` would fork behavior for React / future Solid bindings.

## Options considered

- **A. Vue-only `rootType` prop with local convert logic** — fast for one binding; React/Solid diverge.**否决**.
- **B. Host must only pass a full `schema` with the desired `type`** — works, but no explicit control surface or store API; easy to desync when JSON panel / inference also mutate root.**不足**.
- **C. Core root-type API + thin framework wiring（本决策）** — pure helpers + `SchemaStore.setRootType`; Vue/React expose `rootType` and mirror events.**采纳**.

## Decision

1. **`@jse-editor/core` owns root-type semantics**:
   - `getRootType(schema, enableEnumType?)` — same classification as property rows (`deriveEditorFieldType`).
   - `applyRootType(schema, nextType)` — convert root via `convertFieldType`.
   - `resolveRootTypeControl(schema, rootType?, options?)` — reconcile a controlled `rootType` prop with `schema` (when `rootType` is set and differs from derived type, convert; otherwise derive).
   - `SchemaStore.setRootType(nextType, options?)` — commit `applyRootType` when the derived type changes.
2. **Framework bindings only wire props/events**:
   - Vue: `rootType` + `update:rootType` (alongside `schema` / `update:schema`).
   - React: `rootType` + `onRootTypeChange`.
   - Do **not** hardcode a root type picker into the editor toolbar; hosts may bind their own UI to the prop.
3. **Visual editor**: when the effective root type is **not** `object`, render the root `typePanel` tree (same as a property body) instead of the object property list / add-field empty state.
4. **Future Solid (and others)** MUST reuse the same core helpers / store method; no per-framework convert logic.

## Rationale

Matches ADR-0003 / ADR-0004: domain logic in core, adapters only inject. Explicit `rootType` makes host intent clear next to the schema v-model without forcing toolbar chrome.

## Consequences

- Non-object roots become a supported editing path in the visual panel.
- Controlled `rootType` wins over a conflicting `schema.type` until the host updates schema from `update:schema` / `onSchemaChange`.
- Spec: [`../specs/root-type.md`](../specs/root-type.md).

## Related

- [ADR-0003](./0003-framework-bindings-scope.md)
- [ADR-0004](./0004-i18n-external-control.md)
