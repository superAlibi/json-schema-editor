# `@jse/ui-schema`

Framework-agnostic **editor UI** layer: JSON Forms–style renderer registry (`tester` + `rank`), slot context types, and theme presets.

## Renderer registry

Register `{ name, renderer, tester, defaultOptions? }` entries. Dispatch picks the highest tester rank (`-1` = not applicable); ties prefer later entries. Override built-ins by registering a higher-rank entry for the same slot (or a path-scoped tester such as `pathEndsWith`).

Host-owned widget parameters travel via `defaultOptions` / component props. The library provide/injects render context only.

Slots: `label` (parent) → `keyInput` | `titleInput` | `typeSelector` | `requiredToggle` | `deleteButton`; sibling `typePanel`.  
Built-in testers: `rankWith`, `and` / `or` / `not`, `isSlot`, `fieldTypeIs`, `schemaTypeIs`, `schemaHasRef`, `pathEndsWith`, `always`.

## Theme presets

`EditorThemePreset` carries optional `tokens`, Tailwind `classes`, and additional `renderers` merged after defaults.

## Spec / ADR

- [`docs/specs/renderer-registry.md`](../../docs/specs/renderer-registry.md)
- [`docs/adr/0001-jsonforms-style-renderer-registry.md`](../../docs/adr/0001-jsonforms-style-renderer-registry.md)
