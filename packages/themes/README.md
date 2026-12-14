# `@jse/themes` (Deprecated / reserved — do not expand)

**Product decision:** no official theme packs ([ADR-0007](../../docs/adr/0007-no-official-themes-keep-ui-schema.md)). Framework bindings have no built-in UI kit; appearance comes from external theme libraries / host `renderers` ([ADR-0008](../../docs/adr/0008-framework-bindings-no-builtin-ui.md)).

This directory and historically related packages (`@jse/vue-shadcn`, `@jse/vue-nuxtui`) are **not** maintained as product surface; removal is a follow-up. Prefer host `defineRendererEntry` + design-system components.

For slot / registry contracts use [`@jse/ui-schema`](../ui-schema) (kept; not a theme).
