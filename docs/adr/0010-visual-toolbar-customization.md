# ADR-0010: Visual toolbar slots and action callbacks

## Status

Accepted

## Context

After merging shell chrome into the left visual `jse-toolbar` (title, root type / 「修改分组」, add field, fullscreen), hosts need to restyle or rewire those actions without forking `SchemaVisualEditor`. Renderer registry covers property-tree widgets, not this shell chrome row.

## Decision

1. `SchemaVisualEditor` (and `JsonSchemaEditor` forwarding) expose Vue slots / React render props for the visual toolbar, plus optional `toolbarActions` callbacks for **添加字段** (`addField`), **修改分组** (`changeGroup` → root `setRootType`), and **全屏** (`toggleFullscreen`).
2. Omitting a slot or handler MUST preserve today’s default chrome and behavior.
3. Scoped slot / render-prop payload MUST include resolved `actions`, `state`, and theme `components.AddFieldButton` so custom toolbars can reuse built-ins.
4. Right-hand JSON panel header remains out of scope.

## Consequences

- Spec [`../specs/visual-toolbar.md`](../specs/visual-toolbar.md) defines the contract.
- Theme packs (`vue-nuxt` / `react-shadcn`) forward slots/props; `AddFieldButton` may expose `open()` for the default `actions.addField` path.

## Related

- [ADR-0008](./0008-framework-bindings-no-builtin-ui.md)
- [ADR-0009](./0009-root-type-toolbar-selector.md)
