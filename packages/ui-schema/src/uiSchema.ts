import { mergeRendererEntries } from "./dispatch.ts";
import type {
  EditorRendererEntry,
  EditorThemeClasses,
  EditorThemePreset,
} from "./types.ts";

/** Merge theme presets (tokens, classes, renderers) left-to-right. */
export function mergeThemePresets<TComponent = unknown>(
  ...presets: Array<EditorThemePreset<TComponent> | undefined>
): EditorThemePreset<TComponent> {
  const tokens: Record<string, string> = {};
  const classes: EditorThemeClasses = {};
  const rendererLists: Array<EditorRendererEntry<TComponent>[] | undefined> = [];
  let name: string | undefined;

  for (const preset of presets) {
    if (!preset) continue;
    if (preset.name) name = preset.name;
    if (preset.tokens) Object.assign(tokens, preset.tokens);
    if (preset.classes) Object.assign(classes, preset.classes);
    if (preset.renderers) rendererLists.push(preset.renderers);
  }

  return {
    ...(name ? { name } : {}),
    tokens,
    classes,
    renderers: mergeRendererEntries(...rendererLists),
  };
}
