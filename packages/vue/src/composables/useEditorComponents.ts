import type { EditorFieldType } from "@jse/core";
import {
  type EditorRegistry,
  type EditorUiSchema,
  type EditorUiSchemaNode,
  type KeyInputContext,
  mergeEditorRegistries,
  type OneOfInputContext,
  resolveUiSchemaAtPath,
  resolveWidgetRef,
  type TitleInputContext,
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
  type Slot,
  toValue,
} from "vue";

export interface EditorComponents {
  /** Custom widget replacing property-key text input (receives `KeyInputContext`; falls back to `DefaultKeyInput`). */
  keyInput?: Component;
  /** Custom widget replacing schema.title text input (receives `TitleInputContext`; falls back to `DefaultTitleInput`). */
  titleInput?: Component;
  /** Custom widget replacing manual oneOf choice editor (receives `OneOfInputContext`; falls back to `DefaultOneOfInput`). */
  oneOfInput?: Component;
  /** Custom widget replacing field type selector (receives `TypeSelectorContext`; falls back to `TypeDropdown`). */
  typeSelector?: Component;
}

export interface ResolvedEditorRegistry {
  widgets: Record<string, Component | undefined>;
  templates: Record<string, Component | undefined>;
  fields: Record<string, Component | undefined>;
  keyInput?: Component;
  titleInput?: Component;
  oneOfInput?: Component;
  typeSelector?: Component;
  editorUiSchema?: EditorUiSchema<Component>;
  keyInputSlot?: Slot<KeyInputContext>;
  titleInputSlot?: Slot<TitleInputContext>;
  oneOfInputSlot?: Slot<OneOfInputContext>;
  enableEnumType: boolean;
  /** Types to hide from selectors. Default `[]` (all enabled). */
  disabledFieldTypes: readonly EditorFieldType[];
  /**
   * When true, hide built-in title/description UI; custom key widgets write them
   * via `KeyInputContext.onUpdateMeta`. Auto-enabled when app provides `components.keyInput`
   * or `#key-input` (theme-only key widgets do not flip this).
   */
  hidePropertyMeta: boolean;
}

export interface ProvideEditorRegistryOptions {
  registry?: MaybeRefOrGetter<EditorRegistry<Component> | undefined>;
  themeRegistry?: MaybeRefOrGetter<EditorRegistry<Component> | undefined>;
  editorUiSchema?: MaybeRefOrGetter<EditorUiSchema<Component> | undefined>;
  keyInputSlot?: () => Slot<KeyInputContext> | undefined;
  titleInputSlot?: () => Slot<TitleInputContext> | undefined;
  oneOfInputSlot?: () => Slot<OneOfInputContext> | undefined;
  enableEnumType?: MaybeRefOrGetter<boolean>;
  disabledFieldTypes?: MaybeRefOrGetter<readonly EditorFieldType[] | undefined>;
  hidePropertyMeta?: MaybeRefOrGetter<boolean | undefined>;
}

export const EditorComponentsKey: InjectionKey<ComputedRef<ResolvedEditorRegistry>> =
  Symbol("JseEditorComponents");

export function toRawComponent<T extends Component>(comp: T | undefined): T | undefined {
  if (!comp) return undefined;
  return typeof comp === "object" || typeof comp === "function" ? markRaw(comp) : comp;
}

function markRawRecord(
  record: Record<string, Component | undefined> | undefined,
): Record<string, Component | undefined> {
  const result: Record<string, Component | undefined> = {};
  if (!record) return result;
  for (const [key, comp] of Object.entries(record)) {
    if (comp) {
      result[key] = toRawComponent(comp);
    }
  }
  return result;
}

/**
 * Provide RJSF-style extension registry (`widgets`, `templates`, `fields`),
 * path-scoped `editorUiSchema`, ergonomic `components` shorthand, and scoped slots
 * to the recursive editor subtree. Every component is automatically `markRaw`-wrapped.
 */
export function provideEditorComponents(
  components: MaybeRefOrGetter<EditorComponents | undefined>,
  options?: ProvideEditorRegistryOptions,
): ComputedRef<ResolvedEditorRegistry> {
  const parent = inject(EditorComponentsKey, undefined);

  const resolved = computed<ResolvedEditorRegistry>(() => {
    const localComponents = toValue(components) ?? {};
    const localRegistry = toValue(options?.registry);
    const themeRegistry = toValue(options?.themeRegistry);
    const localUiSchema = toValue(options?.editorUiSchema);
    const parentVal = parent?.value;

    const merged = mergeEditorRegistries<Component>(
      parentVal
        ? {
            widgets: parentVal.widgets,
            templates: parentVal.templates,
            fields: parentVal.fields,
          }
        : undefined,
      themeRegistry,
      localRegistry,
      {
        widgets: {
          keyInput: localComponents.keyInput,
          titleInput: localComponents.titleInput,
          oneOfInput: localComponents.oneOfInput,
          typeSelector: localComponents.typeSelector,
        },
      },
    );

    const widgets = markRawRecord(merged.widgets);
    const templates = markRawRecord(merged.templates);
    const fields = markRawRecord(merged.fields);

    const localKeySlot = options?.keyInputSlot?.();
    const localTitleSlot = options?.titleInputSlot?.();
    const localOneOfSlot = options?.oneOfInputSlot?.();

    return {
      widgets,
      templates,
      fields,
      keyInput: widgets.keyInput,
      titleInput: widgets.titleInput,
      oneOfInput: widgets.oneOfInput,
      typeSelector: widgets.typeSelector,
      editorUiSchema: localUiSchema ?? parentVal?.editorUiSchema,
      keyInputSlot: localKeySlot ?? parentVal?.keyInputSlot,
      titleInputSlot: localTitleSlot ?? parentVal?.titleInputSlot,
      oneOfInputSlot: localOneOfSlot ?? parentVal?.oneOfInputSlot,
      enableEnumType:
        options?.enableEnumType !== undefined
          ? toValue(options.enableEnumType)
          : (parentVal?.enableEnumType ?? true),
      disabledFieldTypes:
        options?.disabledFieldTypes !== undefined
          ? (toValue(options.disabledFieldTypes) ?? [])
          : (parentVal?.disabledFieldTypes ?? []),
      hidePropertyMeta:
        options?.hidePropertyMeta !== undefined
          ? Boolean(toValue(options.hidePropertyMeta))
          : (parentVal?.hidePropertyMeta ?? false),
    };
  });

  provide(EditorComponentsKey, resolved);
  return resolved;
}

const defaultRegistry = computed<ResolvedEditorRegistry>(() => ({
  widgets: {},
  templates: {},
  fields: {},
  enableEnumType: true,
  disabledFieldTypes: [],
  hidePropertyMeta: false,
}));

export function useEditorComponents(): ComputedRef<ResolvedEditorRegistry> {
  return inject(EditorComponentsKey, defaultRegistry);
}

export function resolvePathUiSchema(
  registry: ResolvedEditorRegistry,
  path: string[],
): EditorUiSchemaNode<Component> {
  return resolveUiSchemaAtPath<Component>(registry.editorUiSchema, path);
}

export function resolveKeyWidget(
  registry: ResolvedEditorRegistry,
  path: string[],
): Component | undefined {
  const uiNode = resolveUiSchemaAtPath<Component>(registry.editorUiSchema, path);
  const fromUi = resolveWidgetRef<Component>(uiNode["ui:keyWidget"], registry, "keyInput");
  return toRawComponent(fromUi ?? registry.widgets.keyInput);
}

export function resolveTitleWidget(
  registry: ResolvedEditorRegistry,
  path: string[],
): Component | undefined {
  const uiNode = resolveUiSchemaAtPath<Component>(registry.editorUiSchema, path);
  const fromUi = resolveWidgetRef<Component>(uiNode["ui:titleWidget"], registry, "titleInput");
  return toRawComponent(fromUi ?? registry.widgets.titleInput);
}

export function resolveOneOfWidget(
  registry: ResolvedEditorRegistry,
  path: string[],
): Component | undefined {
  const uiNode = resolveUiSchemaAtPath<Component>(registry.editorUiSchema, path);
  const fromUi = resolveWidgetRef<Component>(uiNode["ui:oneOfWidget"], registry, "oneOfInput");
  return toRawComponent(fromUi ?? registry.widgets.oneOfInput);
}

export function resolveTypeWidget(
  registry: ResolvedEditorRegistry,
  path: string[],
): Component | undefined {
  const uiNode = resolveUiSchemaAtPath<Component>(registry.editorUiSchema, path);
  const fromUi = resolveWidgetRef<Component>(uiNode["ui:typeWidget"], registry, "typeSelector");
  return toRawComponent(fromUi ?? registry.widgets.typeSelector);
}

/** Whether built-in title/description controls should be hidden for this path. */
export function shouldHidePropertyMeta(
  registry: ResolvedEditorRegistry,
  path: string[],
): boolean {
  const uiNode = resolveUiSchemaAtPath<Component>(registry.editorUiSchema, path);
  if (typeof uiNode["ui:hidePropertyMeta"] === "boolean") {
    return uiNode["ui:hidePropertyMeta"];
  }
  return registry.hidePropertyMeta;
}
