import type { EditorFieldType, JSONSchema, StringFormatsConfig } from "@jse/core";
import {
  dispatchRenderer,
  type EditorRenderContext,
  type EditorRendererEntry,
  type EditorSlot,
  type EditorThemePreset,
  mergeRendererEntries,
  mergeThemePresets,
} from "@jse/ui-schema";
import {
  type Component,
  type ComputedRef,
  computed,
  type InjectionKey,
  inject,
  type MaybeRefOrGetter,
  markRaw,
  provide,
  toValue,
} from "vue";

export interface ResolvedEditorRenderers {
  renderers: EditorRendererEntry<Component>[];
  enableEnumType: boolean;
  disabledFieldTypes: readonly EditorFieldType[];
  /** Explicit prop; `undefined` means auto (hide when key renderer ≠ default). */
  hidePropertyMeta?: boolean;
  /**
   * Custom string `format` picker values.
   * `string` appends one; `string[]` replaces the built-in list.
   */
  stringFormats?: StringFormatsConfig;
}

export interface ProvideEditorRenderersOptions {
  renderers?: MaybeRefOrGetter<EditorRendererEntry<Component>[] | undefined>;
  themePreset?: MaybeRefOrGetter<EditorThemePreset<Component> | undefined>;
  enableEnumType?: MaybeRefOrGetter<boolean>;
  disabledFieldTypes?: MaybeRefOrGetter<readonly EditorFieldType[] | undefined>;
  hidePropertyMeta?: MaybeRefOrGetter<boolean | undefined>;
  stringFormats?: MaybeRefOrGetter<StringFormatsConfig | undefined>;
  /** Lowest-rank built-in entries (defaults). */
  defaultRenderers?: MaybeRefOrGetter<EditorRendererEntry<Component>[] | undefined>;
}

export const EditorRenderersKey: InjectionKey<ComputedRef<ResolvedEditorRenderers>> =
  Symbol("JseEditorRenderers");

function markEntries(
  entries: EditorRendererEntry<Component>[] | undefined,
): EditorRendererEntry<Component>[] {
  if (!entries) return [];
  return entries.map((entry) => ({
    ...entry,
    renderer:
      typeof entry.renderer === "object" || typeof entry.renderer === "function"
        ? markRaw(entry.renderer)
        : entry.renderer,
  }));
}

export function provideEditorRenderers(
  options: ProvideEditorRenderersOptions = {},
): ComputedRef<ResolvedEditorRenderers> {
  const parent = inject(EditorRenderersKey, undefined);

  const resolved = computed<ResolvedEditorRenderers>(() => {
    const parentVal = parent?.value;
    const theme = toValue(options.themePreset);
    const baseDefaults = parentVal ? [] : markEntries(toValue(options.defaultRenderers));
    const themeRenderers = markEntries(theme?.renderers);
    const localRenderers = markEntries(toValue(options.renderers));

    const renderers = mergeRendererEntries(
      parentVal?.renderers,
      baseDefaults,
      themeRenderers,
      localRenderers,
    );

    return {
      renderers,
      enableEnumType:
        options.enableEnumType !== undefined
          ? toValue(options.enableEnumType)
          : (parentVal?.enableEnumType ?? true),
      disabledFieldTypes:
        options.disabledFieldTypes !== undefined
          ? (toValue(options.disabledFieldTypes) ?? [])
          : (parentVal?.disabledFieldTypes ?? []),
      hidePropertyMeta:
        options.hidePropertyMeta !== undefined
          ? toValue(options.hidePropertyMeta)
          : parentVal?.hidePropertyMeta,
      stringFormats:
        options.stringFormats !== undefined
          ? toValue(options.stringFormats)
          : parentVal?.stringFormats,
    };
  });

  provide(EditorRenderersKey, resolved);
  return resolved;
}

const emptyRegistry = computed<ResolvedEditorRenderers>(() => ({
  renderers: [],
  enableEnumType: true,
  disabledFieldTypes: [],
  hidePropertyMeta: undefined,
  stringFormats: undefined,
}));

export function useEditorRenderers(): ComputedRef<ResolvedEditorRenderers> {
  return inject(EditorRenderersKey, emptyRegistry);
}

export function dispatchAtPath(
  registry: ResolvedEditorRenderers,
  ctx: EditorRenderContext,
): EditorRendererEntry<Component> | undefined {
  return dispatchRenderer(registry.renderers, ctx);
}

export function shouldHidePropertyMeta(
  registry: ResolvedEditorRenderers,
  path: string[],
  schema: JSONSchema = { type: "object" },
): boolean {
  if (typeof registry.hidePropertyMeta === "boolean") {
    return registry.hidePropertyMeta;
  }

  const keyEntry = dispatchRenderer(registry.renderers, {
    slot: "keyInput",
    path,
    schema,
  });
  return Boolean(keyEntry && keyEntry.name !== "defaultKeyInput");
}

export function mergeThemeForEditor(
  ...presets: Array<EditorThemePreset<Component> | undefined>
): EditorThemePreset<Component> {
  return mergeThemePresets(...presets);
}

export type { EditorSlot };
