# Spec: Visual toolbar customization

RFC 2119 keywords apply. Complements [ADR-0010](../adr/0010-visual-toolbar-customization.md).

## 1. Default chrome

1. `SchemaVisualEditor` MUST render a visual toolbar (`.jse-toolbar` / `[data-jse-visual-toolbar]`) whose default content includes the root-type selector (「修改分组」), and when applicable the theme add-field control and fullscreen toggle.
2. When hosted by `JsonSchemaEditor`, that toolbar MUST also show the shell title and optional fullscreen control (see [`root-type.md`](./root-type.md) §2.10). The JSON panel toolbar MUST remain independent.

## 2. Action callbacks

3. Vue and React hosts MUST accept optional `toolbarActions` with any of:
   - `addField?: () => void` — 添加字段
   - `changeGroup?: (type: EditorFieldType) => void` — 修改分组 (root type)
   - `toggleFullscreen?: () => void` — 全屏
4. When a handler is provided, the default control that would perform that action MUST call the handler instead of the built-in implementation.
5. When a handler is omitted, built-in behavior MUST remain:
   - `addField` → theme `AddFieldButton` at path `[]` (when available and root is object)
   - `changeGroup` → `store.setRootType(type, …)`
   - `toggleFullscreen` → shell fullscreen toggle (`toggleFullscreen` event / `onToggleFullscreen`)

## 3. Slots / render props

6. Vue `SchemaVisualEditor` / `JsonSchemaEditor` MUST expose:
   - `toolbar` — replaces the entire toolbar inner content when provided
   - `toolbar-start` — appended in the leading row after the default title / type controls
   - `toolbar-actions` — replaces the default trailing actions (add field + fullscreen) when provided
   - `toolbar-end` — appended after trailing actions
7. React MUST expose the same surfaces as `renderToolbar`, `renderToolbarStart`, `renderToolbarActions`, and `renderToolbarEnd`.
8. Each slot / render prop MUST receive `{ actions, state, components }` where:
   - `actions` always exposes the three resolved functions from §2
   - `state` includes at least `rootType`, `readOnly`, `fullscreen`, `showFullscreenToggle`, `canAddField`, and optional `shellTitle`
   - `components.AddFieldButton` is the theme-injected control or `null`
9. Theme wrappers (`@jse-editor/vue-nuxt`, `@jse-editor/react-shadcn`) MUST forward these slots / render props and `toolbarActions` to the framework shell.
