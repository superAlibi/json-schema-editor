import type { EditorThemePreset } from "@jse/ui-schema";
import type { Component } from "vue";
import { markRaw } from "vue";
import ShadcnKeyInput from "./components/ShadcnKeyInput.vue";
import ShadcnTitleInput from "./components/ShadcnTitleInput.vue";

/** Registry widgets that replace default key/title inputs with shadcn-styled controls. */
export function createShadcnWidgets(): {
  keyInput: Component;
  titleInput: Component;
} {
  return {
    keyInput: markRaw(ShadcnKeyInput),
    titleInput: markRaw(ShadcnTitleInput),
  };
}

/**
 * Theme preset for `<JsonSchemaEditor :theme-preset="shadcnEditorTheme" />`.
 * Pair with `@jse/vue-shadcn/styles.css` and wrap the editor in `.jse-shadcn`.
 */
export function createShadcnEditorTheme(
  overrides?: Partial<EditorThemePreset<Component>>,
): EditorThemePreset<Component> {
  const widgets = createShadcnWidgets();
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

export const shadcnEditorTheme = createShadcnEditorTheme();
