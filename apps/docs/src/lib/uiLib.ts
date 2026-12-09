import type { ThemeKey } from "@playground/playground/themes.ts";

/** Docs Vue island: UI kit binding (color mode follows Starlight separately). */
export type UiLibKey = "default" | "shadcn" | "nuxtui";

export const UI_LIB_OPTIONS: ReadonlyArray<{
  value: UiLibKey;
  labelZh: string;
  labelEn: string;
}> = [
  { value: "default", labelZh: "默认", labelEn: "Default" },
  { value: "shadcn", labelZh: "shadcn", labelEn: "shadcn" },
  { value: "nuxtui", labelZh: "Nuxt UI", labelEn: "Nuxt UI" },
];

/** Map UI kit → playground ThemeKey used by demo pages' THEME_PRESETS. */
export function uiLibToThemeKey(uiLib: UiLibKey): ThemeKey {
  switch (uiLib) {
    case "shadcn":
      return "shadcn";
    case "nuxtui":
      return "nuxtui";
    default:
      // Color (light/dark) is applied via `.dark` on the island shell, not ThemeKey.
      return "light";
  }
}
