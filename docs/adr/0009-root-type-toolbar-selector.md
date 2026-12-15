# ADR-0009: Root type selector in the visual toolbar

## Status

Accepted (supersedes the “no toolbar root-type picker” clause of [ADR-0006](./0006-root-schema-type-control.md) §Decision.2)

## Context

ADR-0006 introduced controllable `rootType` without a built-in toolbar picker so hosts could bind their own UI. Preview feedback showed the static visual-panel label (`schemaEditorEditModeVisual` / 「可视化」) in `SchemaVisualEditor`’s `jse-toolbar > .jse-row-gap` is the natural place to switch root type, and users expect that control in-product.

## Decision

1. Replace the static “Visual” title in `SchemaVisualEditor`’s toolbar row with the existing `typeSelector` slot (`TypeSelectField` → theme `TypeDropdown`), bound to path `[]` and `store.setRootType`.
2. Keep host `rootType` / `update:rootType` (Vue) and `onRootTypeChange` (React) as the control surface; the toolbar is an in-editor binding to the same store API, not a second source of truth.
3. External host pickers remain optional; the toolbar selector is the default UX.

## Consequences

- Spec [`../specs/root-type.md`](../specs/root-type.md) requires the toolbar root-type control.
- ADR-0006’s core helpers / store API are unchanged.

## Related

- [ADR-0006](./0006-root-schema-type-control.md)
