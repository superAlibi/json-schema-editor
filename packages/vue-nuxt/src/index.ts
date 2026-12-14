import "./styles/editor.css";
import "./styles/nuxtui.css";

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

/** Re-export framework wiring from `@jse-editor/vue` for a single import path. */
export type {
  ProvideEditorRenderersOptions,
  PropertyExpandApi,
  PropertyNodeInfo,
  ResolvedEditorRenderers,
  VueSchemaStore,
} from "@jse-editor/vue";
export {
  canExpandPropertyBody,
  createVueSchemaStore,
  DEFAULT_TYPE_SELECTOR_NAME,
  dispatchAtPath,
  EditorRenderersKey,
  hasCustomLabel,
  mergeThemeClass,
  propertyPathKey,
  PropertyExpandKey,
  provideEditorRenderers,
  providePropertyExpandState,
  provideSchemaStore,
  provideThemeClasses,
  provideTranslation,
  resolveLabelEntry,
  resolveTypePanelEntry,
  SchemaStoreKey,
  shouldHidePropertyMeta,
  ThemeClassesKey,
  TranslationKey,
  useEditorRenderers,
  useOptionalPropertyExpand,
  useOptionalSchemaStore,
  usePropertyExpand,
  usePropertyExpanded,
  usePropertyNode,
  useSchemaAtPath,
  useSchemaStore,
  useThemeClasses,
  useTranslation,
} from "@jse-editor/vue";

export { default as AddFieldButton } from "./components/editor/AddFieldButton.vue";
export { default as JsonSchemaEditor } from "./components/editor/JsonSchemaEditor.vue";
export { default as SchemaVisualEditor } from "./components/editor/SchemaVisualEditor.vue";
export { default as TypeDropdown } from "./components/editor/TypeDropdown.vue";
/** Layout shells / slot dispatchers from the framework package. */
export {
  JsonSchemaPreview,
  JsonSchemaSourcePanel,
  SchemaFieldList,
  SchemaPropertyEditor,
  SchemaTypeSelector,
  TypeEditor,
  DeleteButtonField,
  ExpandSymbolField,
  KeyInputField,
  RequiredToggleField,
  StringFormatField,
  TitleInputField,
  TypeSelectField,
  AddFieldButtonKey,
} from "@jse-editor/vue";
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
export { default as NuxtUiKeyInput } from "./components/fallbacks/NuxtUiKeyInput.vue";
export { default as NuxtUiTitleInput } from "./components/fallbacks/NuxtUiTitleInput.vue";
export { default as NuxtUiInput } from "./components/ui/Input.vue";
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

export { createDefaultEditorRenderers, createNuxtEditorRenderers } from "./renderers/defaultRenderers.ts";
