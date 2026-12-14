import type { Component, InjectionKey } from "vue";

/**
 * Theme packs (e.g. `@jse-editor/vue-nuxt`) provide the concrete Add Field control.
 * Shell editors inject it — the framework package does not ship the widget.
 */
export const AddFieldButtonKey: InjectionKey<Component> = Symbol("JseAddFieldButton");
