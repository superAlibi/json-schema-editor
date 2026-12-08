import type { EditorFieldType, JSONSchema } from "@jse/core";
import {
  dispatchRenderer,
  type EditorRenderContext,
  type EditorRendererEntry,
  type EditorSlot,
  type EditorThemePreset,
  type EditorUiSchema,
  mergeRendererEntries,
  mergeThemePresets,
  resolveUiSchemaAtPath,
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
  editorUiSchema?: EditorUiSchema;
  enableEnumType: boolean;
  disabledFieldTypes: readonly EditorFieldType[];
  /** Explicit prop; `undefined` means auto (hide when key renderer ≠ default). */
  hidePropertyMeta?: boolean;
}

export interface ProvideEditorRenderersOptions {
  renderers?: MaybeRefOrGetter<EditorRendererEntry<Component>[] | undefined>;
  themePreset?: MaybeRefOrGetter<EditorThemePreset<Component> | undefined>;
  editorUiSchema?: MaybeRefOrGetter<EditorUiSchema | undefined>;
  enableEnumType?: MaybeRefOrGetter<boolean>;
  disabledFieldTypes?: MaybeRefOrGetter<readonly EditorFieldType[] | undefined>;
  hidePropertyMeta?: MaybeRefOrGetter<boolean | undefined>;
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
      editorUiSchema: toValue(options.editorUiSchema) ?? parentVal?.editorUiSchema,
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
}));

export function useEditorRenderers(): ComputedRef<ResolvedEditorRenderers> {
  return inject(EditorRenderersKey, emptyRegistry);
}

export function resolvePathUiSchema(
  registry: ResolvedEditorRenderers,
  path: string[],
) {
  return resolveUiSchemaAtPath(registry.editorUiSchema, path);
}

export function dispatchAtPath(
  registry: ResolvedEditorRenderers,
  ctx: Omit<EditorRenderContext, "uiNode"> & { uiNode?: EditorRenderContext["uiNode"] },
): EditorRendererEntry<Component> | undefined {
  const uiNode = ctx.uiNode ?? resolvePathUiSchema(registry, ctx.path);
  return dispatchRenderer(registry.renderers, { ...ctx, uiNode });
}

export function shouldHidePropertyMeta(
  registry: ResolvedEditorRenderers,
  path: string[],
  schema: JSONSchema = { type: "object" },
): boolean {
  const uiNode = resolvePathUiSchema(registry, path);
  if (typeof uiNode["ui:hidePropertyMeta"] === "boolean") {
    return uiNode["ui:hidePropertyMeta"];
  }
  if (typeof registry.hidePropertyMeta === "boolean") {
    return registry.hidePropertyMeta;
  }

  const keyEntry = dispatchRenderer(registry.renderers, {
    slot: "keyInput",
    path,
    schema,
    uiNode,
  });
  return Boolean(keyEntry && keyEntry.name !== "defaultKeyInput");
}

export function mergeThemeForEditor(
  ...presets: Array<EditorThemePreset<Component> | undefined>
): EditorThemePreset<Component> {
  return mergeThemePresets(...presets);
}

export type { EditorSlot };
