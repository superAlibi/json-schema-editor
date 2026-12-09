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
 *
 * Color tokens (`--jse-border` / `--jse-accent` / kit vars) live in CSS so
 * `.dark` / `[data-theme=dark]` (including ancestor) can adapt — do not bake
 * light-only colors into inline `tokens` (inline style wins over dark CSS).
 */
export function createShadcnEditorTheme(
  overrides?: Partial<EditorThemePreset<Component>>,
): EditorThemePreset<Component> {
  return {
    name: "shadcn",
    tokens: {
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
