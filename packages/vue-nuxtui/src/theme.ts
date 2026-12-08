import {
  defineRendererEntry,
  type EditorThemePreset,
  isSlot,
  rankWith,
} from "@jse/ui-schema";
import type { Component } from "vue";
import { markRaw } from "vue";
import NuxtUiKeyInput from "./components/NuxtUiKeyInput.vue";
import NuxtUiTitleInput from "./components/NuxtUiTitleInput.vue";

/** Theme renderers that outrank defaults (rank 2). */
export function createNuxtUiRenderers() {
  return [
    defineRendererEntry<Component>({
      name: "nuxtUiKeyInput",
      renderer: markRaw(NuxtUiKeyInput),
      tester: rankWith(2, isSlot("keyInput")),
    }),
    defineRendererEntry<Component>({
      name: "nuxtUiTitleInput",
      renderer: markRaw(NuxtUiTitleInput),
      tester: rankWith(2, isSlot("titleInput")),
    }),
  ];
}

/**
 * Theme preset for `<JsonSchemaEditor :theme-preset="nuxtUiEditorTheme" />`.
 * Pair with `@jse/vue-nuxtui/styles.css` and wrap the editor in `.jse-nuxtui`.
 */
export function createNuxtUiEditorTheme(
  overrides?: Partial<EditorThemePreset<Component>>,
): EditorThemePreset<Component> {
  return {
    name: "nuxtui",
    tokens: {
      "--jse-radius": "0.375rem",
      "--jse-border": "#e2e8f0",
      "--jse-accent": "#00dc82",
      "--jse-primary": "#00dc82",
      ...(overrides?.tokens ?? {}),
    },
    classes: {
      root: "jse-nuxtui",
      input: "jse-nuxtui-input",
      ...(overrides?.classes ?? {}),
    },
    renderers: [...createNuxtUiRenderers(), ...(overrides?.renderers ?? [])],
  };
}

export const nuxtUiEditorTheme = createNuxtUiEditorTheme();
