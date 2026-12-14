import type { ThemeKey } from "@vue-demos/lib/themes.ts";

/** Docs island chrome only — Nuxt UI is the sole Vue renderer set. */
export type UiLibKey = "nuxtui";

export const UI_LIB_OPTIONS: { value: UiLibKey; labelZh: string; labelEn: string }[] = [
  { value: "nuxtui", labelZh: "Nuxt UI", labelEn: "Nuxt UI" },
];

/** Map UI kit → demo ThemeKey used by demo pages' THEME_PRESETS. */
export function uiLibToThemeKey(_uiLib: UiLibKey): ThemeKey {
  // Color (light/dark) is applied via `.dark` on the island shell, not ThemeKey.
  return "light";
}
