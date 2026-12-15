export type {
  BuiltinStringFormat,
  EditorFieldType,
  I18nConfig,
  JSONSchema,
  LocaleCode,
  MessageKey,
  MessageOverrides,
  NewField,
  ObjectJSONSchema,
  OneOfValueType,
  SchemaType,
  SchemaValidator,
  StringFormatsConfig,
  TranslateFn,
  Translation,
  ValidationError,
  ValidationResult,
  ValidationTreeNode,
} from "@jse-editor/core";
export {
  BUILTIN_STRING_FORMATS,
  buildValidationTree,
  createAjvValidator,
  createSchemaFromJson,
  createSchemaStore,
  createTranslator,
  DEFAULT_LOCALE,
  en,
  inferSchema,
  listRegisteredLocales,
  registerLocale,
  resolveMessages,
  resolveStringFormats,
  validateJson,
  zh,
} from "@jse-editor/core";

export type {
  DeleteButtonContext,
  EditorRenderContext,
  EditorRendererEntry,
  EditorSlot,
  EditorSlotContextMap,
  EditorThemeClasses,
  EditorThemePreset,
  ExpandSymbolContext,
  KeyInputContext,
  KeyInputMetaPatch,
  OneOfInputContext,
  PropertyLabelContext,
  RankedTester,
  RendererRegistry,
  RequiredToggleContext,
  StringFormatContext,
  TitleInputContext,
  TypePanelContext,
  TypeSelectorContext,
} from "@jse-editor/ui-schema";
export {
  and,
  createRendererRegistry,
  defineRendererEntry,
  dispatchRenderer,
  fieldTypeIs,
  isSlot,
  LABEL_CHILD_SLOTS,
  mergeRendererEntries,
  mergeThemePresets,
  NOT_APPLICABLE,
  or,
  pathEndsWith,
  rankWith,
  schemaTypeIs,
  STRING_PANEL_CHILD_SLOTS,
} from "@jse-editor/ui-schema";

export type {
  ProvideEditorRenderersOptions,
  ResolvedEditorRenderers,
} from "./composables/useEditorRenderers.ts";
export {
  canExpandPropertyBody,
  DEFAULT_TYPE_SELECTOR_NAME,
  dispatchAtPath,
  EditorRenderersKey,
  hasCustomLabel,
  provideEditorRenderers,
  resolveLabelEntry,
  resolveTypePanelEntry,
  shouldHidePropertyMeta,
  useEditorRenderers,
} from "./composables/useEditorRenderers.ts";
export type { PropertyExpandApi } from "./composables/usePropertyExpand.ts";
export {
  pathKey as propertyPathKey,
  PropertyExpandKey,
  providePropertyExpandState,
  useOptionalPropertyExpand,
  usePropertyExpand,
  usePropertyExpanded,
} from "./composables/usePropertyExpand.ts";
export type { RootTypeControlEmit } from "./composables/useRootTypeControl.ts";
export { useRootTypeControl } from "./composables/useRootTypeControl.ts";
export type { PropertyNodeInfo } from "./composables/useSchemaAtPath.ts";
export { usePropertyNode, useSchemaAtPath } from "./composables/useSchemaAtPath.ts";
export type { VueSchemaStore } from "./composables/useSchemaStore.ts";
export {
  createVueSchemaStore,
  provideSchemaStore,
  SchemaStoreKey,
  useOptionalSchemaStore,
  useSchemaStore,
} from "./composables/useSchemaStore.ts";
export {
  mergeThemeClass,
  provideThemeClasses,
  ThemeClassesKey,
  useThemeClasses,
} from "./composables/useThemeClasses.ts";
export {
  provideTranslation,
  TranslationKey,
  useTranslation,
} from "./composables/useTranslation.ts";

export { AddFieldButtonKey } from "./chrome.ts";
export type {
  VisualToolbarActionHandlers,
  VisualToolbarActions,
  VisualToolbarComponents,
  VisualToolbarSlotProps,
  VisualToolbarState,
} from "./visualToolbar.ts";

/** Layout shell + slot dispatchers (concrete widgets live in theme packs). */
export { default as JsonSchemaEditor } from "./components/editor/JsonSchemaEditor.vue";
/** Standalone black JSON preview (CodeMirror: highlight + line numbers). */
export { default as JsonSchemaPreview } from "./components/editor/JsonSchemaPreview.vue";
/** @deprecated Use `JsonSchemaPreview`. */
export { default as JsonSchemaSourcePanel } from "./components/editor/JsonSchemaPreview.vue";
export { default as SchemaFieldList } from "./components/editor/SchemaFieldList.vue";
export { default as SchemaPropertyEditor } from "./components/editor/SchemaPropertyEditor.vue";
export { default as SchemaTypeSelector } from "./components/editor/SchemaTypeSelector.vue";
export { default as SchemaVisualEditor } from "./components/editor/SchemaVisualEditor.vue";
export { default as TypeEditor } from "./components/editor/TypeEditor.vue";
export { default as DeleteButtonField } from "./components/fallbacks/DeleteButtonField.vue";
export { default as ExpandSymbolField } from "./components/fallbacks/ExpandSymbolField.vue";
export { default as KeyInputField } from "./components/fallbacks/KeyInputField.vue";
export { default as RequiredToggleField } from "./components/fallbacks/RequiredToggleField.vue";
export { default as StringFormatField } from "./components/fallbacks/StringFormatField.vue";
export { default as TitleInputField } from "./components/fallbacks/TitleInputField.vue";
export { default as TypeSelectField } from "./components/fallbacks/TypeSelectField.vue";
