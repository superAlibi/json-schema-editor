import {
  type EditorFieldType,
  type JSONSchema,
  listEditorFieldTypes,
  type StringFormatsConfig,
} from "@jse-editor/core";
import {
  dispatchRenderer,
  type EditorRenderContext,
  type EditorRendererEntry,
  type EditorSlot,
  type EditorThemePreset,
  mergeRendererEntries,
  mergeThemePresets,
} from "@jse-editor/ui-schema";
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

/** Built-in typeSelector entry name; anything else is treated as a host override. */
export const DEFAULT_TYPE_SELECTOR_NAME = "defaultTypeSelector";

/**
 * Resolve a custom `label` parent slot. There is no built-in `label` entry —
 * only host overrides. When present, child slots are suppressed.
 */
export function resolveLabelEntry(
  registry: ResolvedEditorRenderers,
  ctx: {
    path: string[];
    schema: JSONSchema;
    fieldType?: EditorFieldType;
  },
): EditorRendererEntry<Component> | undefined {
  return dispatchRenderer(registry.renderers, {
    slot: "label",
    path: ctx.path,
    schema: ctx.schema,
    fieldType: ctx.fieldType,
  });
}

export function hasCustomLabel(
  registry: ResolvedEditorRenderers,
  ctx: {
    path: string[];
    schema: JSONSchema;
    fieldType?: EditorFieldType;
  },
): boolean {
  return Boolean(resolveLabelEntry(registry, ctx));
}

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

/**
 * Resolve the per-type expansion panel renderer.
 *
 * Rules:
 * 1. Always require a matching `typePanel` entry (unknown types → no panel).
 * 2. When the host replaced `typeSelector`, also require the type to appear in
 *    the selector's enabled options (`listEditorFieldTypes` / `disabledFieldTypes`).
 *    Unsupported types must not open a blank broken panel.
 */
export function resolveTypePanelEntry(
  registry: ResolvedEditorRenderers,
  ctx: {
    path: string[];
    schema: JSONSchema;
    fieldType: EditorFieldType;
  },
): EditorRendererEntry<Component> | undefined {
  const typeSelectorEntry = dispatchRenderer(registry.renderers, {
    slot: "typeSelector",
    path: ctx.path,
    schema: ctx.schema,
    fieldType: ctx.fieldType,
  });
  const typeSelectorIsCustom =
    Boolean(typeSelectorEntry) && typeSelectorEntry!.name !== DEFAULT_TYPE_SELECTOR_NAME;

  if (typeSelectorIsCustom) {
    const enabled = listEditorFieldTypes({
      enableEnumType: registry.enableEnumType,
      disabledFieldTypes: registry.disabledFieldTypes,
      includeNull: true,
    });
    // Disabled / unknown types (not offered by the custom selector) → no panel.
    if (!enabled.includes(ctx.fieldType)) {
      return undefined;
    }
  }

  return dispatchRenderer(registry.renderers, {
    slot: "typePanel",
    path: ctx.path,
    schema: ctx.schema,
    fieldType: ctx.fieldType,
  });
}

/** Whether the property row should offer an expand control for type panel / meta. */
export function canExpandPropertyBody(
  registry: ResolvedEditorRenderers,
  ctx: {
    path: string[];
    schema: JSONSchema;
    fieldType: EditorFieldType;
  },
): boolean {
  if (resolveTypePanelEntry(registry, ctx)) return true;
  return !shouldHidePropertyMeta(registry, ctx.path, ctx.schema);
}

export function shouldHidePropertyMeta(
  registry: ResolvedEditorRenderers,
  path: string[],
  schema: JSONSchema = { type: "object" },
): boolean {
  if (typeof registry.hidePropertyMeta === "boolean") {
    return registry.hidePropertyMeta;
  }

  // Custom label owns the whole identity chrome (incl. title).
  if (hasCustomLabel(registry, { path, schema })) return true;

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
