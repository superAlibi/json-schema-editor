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
  createContext,
  createElement,
  type ComponentType,
  type ReactNode,
  useContext,
  useMemo,
} from "react";

/** Built-in typeSelector entry name; anything else is treated as a host override. */
export const DEFAULT_TYPE_SELECTOR_NAME = "defaultTypeSelector";

// Renderer components accept slot-specific context props; keep this loose for registry typing.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ReactRenderer = ComponentType<any>;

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
): EditorRendererEntry<ReactRenderer> | undefined {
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
  renderers: EditorRendererEntry<ReactRenderer>[];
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
  renderers?: EditorRendererEntry<ReactRenderer>[] | undefined;
  themePreset?: EditorThemePreset<ReactRenderer> | undefined;
  enableEnumType?: boolean;
  disabledFieldTypes?: readonly EditorFieldType[] | undefined;
  hidePropertyMeta?: boolean | undefined;
  stringFormats?: StringFormatsConfig | undefined;
  /** Lowest-rank built-in entries (defaults). */
  defaultRenderers?: EditorRendererEntry<ReactRenderer>[] | undefined;
  children?: ReactNode;
}

const emptyRegistry: ResolvedEditorRenderers = {
  renderers: [],
  enableEnumType: true,
  disabledFieldTypes: [],
  hidePropertyMeta: undefined,
  stringFormats: undefined,
};

export const EditorRenderersContext = createContext<ResolvedEditorRenderers | null>(null);

export function EditorRenderersProvider({
  renderers,
  themePreset,
  enableEnumType,
  disabledFieldTypes,
  hidePropertyMeta,
  stringFormats,
  defaultRenderers,
  children,
}: ProvideEditorRenderersOptions) {
  const parent = useContext(EditorRenderersContext);

  const resolved = useMemo<ResolvedEditorRenderers>(() => {
    const baseDefaults = parent ? [] : (defaultRenderers ?? []);
    const themeRenderers = themePreset?.renderers ?? [];
    const localRenderers = renderers ?? [];

    const merged = mergeRendererEntries(
      parent?.renderers,
      baseDefaults,
      themeRenderers,
      localRenderers,
    );

    return {
      renderers: merged,
      enableEnumType:
        enableEnumType !== undefined ? enableEnumType : (parent?.enableEnumType ?? true),
      disabledFieldTypes:
        disabledFieldTypes !== undefined
          ? (disabledFieldTypes ?? [])
          : (parent?.disabledFieldTypes ?? []),
      hidePropertyMeta:
        hidePropertyMeta !== undefined ? hidePropertyMeta : parent?.hidePropertyMeta,
      stringFormats: stringFormats !== undefined ? stringFormats : parent?.stringFormats,
    };
  }, [
    parent,
    renderers,
    themePreset,
    enableEnumType,
    disabledFieldTypes,
    hidePropertyMeta,
    stringFormats,
    defaultRenderers,
  ]);

  return createElement(EditorRenderersContext.Provider, { value: resolved }, children);
}

export function useEditorRenderers(): ResolvedEditorRenderers {
  return useContext(EditorRenderersContext) ?? emptyRegistry;
}

export function dispatchAtPath(
  registry: ResolvedEditorRenderers,
  ctx: EditorRenderContext,
): EditorRendererEntry<ReactRenderer> | undefined {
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
): EditorRendererEntry<ReactRenderer> | undefined {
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

  if (hasCustomLabel(registry, { path, schema })) return true;

  const keyEntry = dispatchRenderer(registry.renderers, {
    slot: "keyInput",
    path,
    schema,
  });
  return Boolean(keyEntry && keyEntry.name !== "defaultKeyInput");
}

export function mergeThemeForEditor(
  ...presets: Array<EditorThemePreset<ReactRenderer> | undefined>
): EditorThemePreset<ReactRenderer> {
  return mergeThemePresets(...presets);
}

export type { EditorSlot };
