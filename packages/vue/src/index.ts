import "./styles/editor.css";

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
} from "@jse/core";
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
} from "@jse/core";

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
} from "@jse/ui-schema";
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
} from "@jse/ui-schema";

export { default as AddFieldButton } from "./components/editor/AddFieldButton.vue";
export { default as JsonSchemaEditor } from "./components/editor/JsonSchemaEditor.vue";
/** Standalone black JSON preview (CodeMirror: highlight + line numbers). */
export { default as JsonSchemaPreview } from "./components/editor/JsonSchemaPreview.vue";
/** @deprecated Use `JsonSchemaPreview`. */
export { default as JsonSchemaSourcePanel } from "./components/editor/JsonSchemaPreview.vue";
export { default as SchemaFieldList } from "./components/editor/SchemaFieldList.vue";
export { default as SchemaPropertyEditor } from "./components/editor/SchemaPropertyEditor.vue";
export { default as SchemaTypeSelector } from "./components/editor/SchemaTypeSelector.vue";
export { default as SchemaVisualEditor } from "./components/editor/SchemaVisualEditor.vue";
export { default as TypeDropdown } from "./components/editor/TypeDropdown.vue";
export { default as TypeEditor } from "./components/editor/TypeEditor.vue";
export { default as ArrayEditor } from "./components/editor/types/ArrayEditor.vue";
export { default as BooleanEditor } from "./components/editor/types/BooleanEditor.vue";
export { default as CombinatorEditor } from "./components/editor/types/CombinatorEditor.vue";
export { default as NumberEditor } from "./components/editor/types/NumberEditor.vue";
export { default as ObjectEditor } from "./components/editor/types/ObjectEditor.vue";
export { default as OneOfEditor } from "./components/editor/types/OneOfEditor.vue";
export { default as RefEditor } from "./components/editor/types/RefEditor.vue";
export { default as StringEditor } from "./components/editor/types/StringEditor.vue";
export { default as DefaultDeleteButton } from "./components/fallbacks/DefaultDeleteButton.vue";
export { default as DefaultExpandSymbol } from "./components/fallbacks/DefaultExpandSymbol.vue";
export { default as DefaultKeyInput } from "./components/fallbacks/DefaultKeyInput.vue";
export { default as DefaultOneOfInput } from "./components/fallbacks/DefaultOneOfInput.vue";
export { default as DefaultRequiredToggle } from "./components/fallbacks/DefaultRequiredToggle.vue";
export { default as DefaultStringFormatSelect } from "./components/fallbacks/DefaultStringFormatSelect.vue";
export { default as DefaultTitleInput } from "./components/fallbacks/DefaultTitleInput.vue";
export { default as DeleteButtonField } from "./components/fallbacks/DeleteButtonField.vue";
export { default as ExpandSymbolField } from "./components/fallbacks/ExpandSymbolField.vue";
export { default as KeyInputField } from "./components/fallbacks/KeyInputField.vue";
export { default as RequiredToggleField } from "./components/fallbacks/RequiredToggleField.vue";
export { default as StringFormatField } from "./components/fallbacks/StringFormatField.vue";
export { default as TitleInputField } from "./components/fallbacks/TitleInputField.vue";
export { default as TypeSelectField } from "./components/fallbacks/TypeSelectField.vue";
export { default as JsonValidator } from "./components/features/JsonValidator.vue";
export { default as SchemaInferencer } from "./components/features/SchemaInferencer.vue";
export { default as JseBadge } from "./components/primitives/JseBadge.vue";
export { default as JseButton } from "./components/primitives/JseButton.vue";
export { default as JseChip } from "./components/primitives/JseChip.vue";
export { default as JseDialog } from "./components/primitives/JseDialog.vue";
export { default as JseInput } from "./components/primitives/JseInput.vue";
export { default as JseNumberInput } from "./components/primitives/JseNumberInput.vue";
export { default as JseSelect } from "./components/primitives/JseSelect.vue";
export { default as JseSwitch } from "./components/primitives/JseSwitch.vue";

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
export { createDefaultEditorRenderers } from "./renderers/defaultRenderers.ts";