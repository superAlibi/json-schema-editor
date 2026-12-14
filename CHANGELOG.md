# Changelog

## Unreleased

### Changed

- Split framework packages from renderer sets (ADR-0008): `@jse-editor/vue` / `@jse-editor/react` are context-only; Vue UI → `@jse-editor/vue-nuxt` (Nuxt UI); React UI → `@jse-editor/react-shadcn` (shadcn/ui).
- Removed `@jse-editor/vue-shadcn`, `@jse-editor/vue-nuxtui`, and `packages/themes`.

## 0.1.0 — 2026-12-07

### Added

- Dual-mode field types: UI `enum` → labeled Choice `oneOf` (`const` + `title`/`description`); UI `oneOf` / `anyOf` / `allOf` → shared `CombinatorEditor` (jsonjoy-builder style).
- `titleInput` extension point (`:components`, `#title-input`, `ui:titleWidget`) with `DefaultTitleInput`; property row edits `schema.title` inline.
- Package `@jse-editor/vue-shadcn` (`ShadcnKeyInput`, `ShadcnTitleInput`, `shadcnEditorTheme`) to verify custom key/title widgets.
- Playground: shadcn theme option; Choice samples (`country` / `role`) beside combinator `paymentMethod`.
- Docs: architecture dual-mode/`titleInput` updates, `docs/jsonjoy-builder-gap.md`, package READMEs for `core` / `ui-schema` / `vue` / playground.

### Changed

- Product main path no longer treats bare JSON Schema `enum` as the authoring target (legacy `enum` remains readable).
- `mergeEditorRegistries` ignores `undefined` widget slots so theme presets are not wiped by empty shorthand props.
- `enableEnumType` gates product Choice (replacing the older oneOf-only naming in docs).
