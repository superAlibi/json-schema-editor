import type { EditorThemePreset } from "@jse/ui-schema";
import type { Component } from "vue";
import { markRaw } from "vue";
import NuxtUiKeyInput from "./components/NuxtUiKeyInput.vue";
import NuxtUiTitleInput from "./components/NuxtUiTitleInput.vue";

/** Registry widgets that replace default key/title inputs with Nuxt UI-styled controls. */
export function createNuxtUiWidgets(): {
  keyInput: Component;
  titleInput: Component;
} {
  return {
    keyInput: markRaw(NuxtUiKeyInput),
    titleInput: markRaw(NuxtUiTitleInput),
  };
}

/**
 * Theme preset for `<JsonSchemaEditor :theme-preset="nuxtUiEditorTheme" />`.
 * Pair with `@jse/vue-nuxtui/styles.css` and wrap the editor in `.jse-nuxtui`.
 */
export function createNuxtUiEditorTheme(
  overrides?: Partial<EditorThemePreset<Component>>,
): EditorThemePreset<Component> {
  const widgets = createNuxtUiWidgets();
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
    registry: {
      widgets: {
        ...widgets,
        ...(overrides?.registry?.widgets ?? {}),
      },
      templates: overrides?.registry?.templates,
      fields: overrides?.registry?.fields,
    },
  };
}

export const nuxtUiEditorTheme = createNuxtUiEditorTheme();
