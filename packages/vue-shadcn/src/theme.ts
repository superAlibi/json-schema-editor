import {
  defineRendererEntry,
  type EditorThemePreset,
  isSlot,
  rankWith,
} from "@jse/ui-schema";
import type { Component } from "vue";
import { markRaw } from "vue";
import ShadcnKeyInput from "./components/ShadcnKeyInput.vue";
import ShadcnTitleInput from "./components/ShadcnTitleInput.vue";

/** Theme renderers that outrank defaults (rank 2). */
export function createShadcnRenderers() {
  return [
    defineRendererEntry<Component>({
      name: "shadcnKeyInput",
      renderer: markRaw(ShadcnKeyInput),
      tester: rankWith(2, isSlot("keyInput")),
    }),
    defineRendererEntry<Component>({
      name: "shadcnTitleInput",
      renderer: markRaw(ShadcnTitleInput),
      tester: rankWith(2, isSlot("titleInput")),
    }),
  ];
}

/**
 * Theme preset for `<JsonSchemaEditor :theme-preset="shadcnEditorTheme" />`.
 * Pair with `@jse/vue-shadcn/styles.css` and wrap the editor in `.jse-shadcn`.
 */
export function createShadcnEditorTheme(
  overrides?: Partial<EditorThemePreset<Component>>,
): EditorThemePreset<Component> {
  return {
    name: "shadcn",
    tokens: {
      "--jse-radius": "0.5rem",
      "--jse-border": "hsl(214.3 31.8% 91.4%)",
      "--jse-accent": "hsl(222.2 47.4% 11.2%)",
      ...(overrides?.tokens ?? {}),
    },
    classes: {
      root: "jse-shadcn",
      input: "jse-shadcn-input",
      ...(overrides?.classes ?? {}),
    },
    renderers: [...createShadcnRenderers(), ...(overrides?.renderers ?? [])],
  };
}

export const shadcnEditorTheme = createShadcnEditorTheme();
