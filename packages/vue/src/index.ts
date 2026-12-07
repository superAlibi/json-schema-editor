import "./styles/editor.css";

// Re-export key @jse/core types & helpers for convenience
export type {
  EditorFieldType,
  JSONSchema,
  NewField,
  ObjectJSONSchema,
  OneOfValueType,
  SchemaType,
  SchemaValidator,
  Translation,
  ValidationError,
  ValidationResult,
  ValidationTreeNode,
} from "@jse/core";
export {
  buildValidationTree,
  createAjvValidator,
  createSchemaFromJson,
  createSchemaStore,
  en,
  inferSchema,
  validateJson,
  zh,
} from "@jse/core";

// Re-export key @jse/ui-schema types & helpers for convenience
export type {
  ComponentDefinition,
  ComponentKind,
  ComponentManifestItem,
  ComponentRegistry,
  DocgenPropDescriptor,
  EditorFields,
  EditorRegistry,
  EditorTemplates,
  EditorThemeClasses,
  EditorThemePreset,
  EditorUiSchema,
  EditorUiSchemaNode,
  EditorWidgets,
  KeyInputContext,
  OneOfInputContext,
  PropsSchemaDiagnostic,
  PropsSchemaExtractionResult,
  PropsSchemaExtractor,
  TitleInputContext,
  TypeSelectorContext,
  UiSchemaEntry,
  UiSchemaStore,
  UiSchemaValidationIssue,
} from "@jse/ui-schema";
export {
  compileEntriesToUiSchema,
  createComponentRegistry,
  createUiSchemaStore,
  decompileUiSchemaToEntries,
  defineComponentDefinition,
  docgenPropsToJsonSchema,
  mergeEditorRegistries,
  mergePropsSchemas,
  mergeThemePresets,
  resolveComponentPropsSchema,
  resolveUiSchemaAtPath,
  resolveWidgetRef,
} from "@jse/ui-schema";

// Main & Visual Editor Components
export { default as AddFieldButton } from "./components/editor/AddFieldButton.vue";
export { default as JsonSchemaEditor } from "./components/editor/JsonSchemaEditor.vue";
export { default as JsonSchemaSourcePanel } from "./components/editor/JsonSchemaSourcePanel.vue";
export { default as SchemaFieldList } from "./components/editor/SchemaFieldList.vue";
export { default as SchemaPropertyEditor } from "./components/editor/SchemaPropertyEditor.vue";
export { default as SchemaTypeSelector } from "./components/editor/SchemaTypeSelector.vue";
export { default as SchemaVisualEditor } from "./components/editor/SchemaVisualEditor.vue";
export { default as TypeDropdown } from "./components/editor/TypeDropdown.vue";
export { default as TypeEditor } from "./components/editor/TypeEditor.vue";
// Type-Specific Editors
export { default as ArrayEditor } from "./components/editor/types/ArrayEditor.vue";
export { default as BooleanEditor } from "./components/editor/types/BooleanEditor.vue";
export { default as CombinatorEditor } from "./components/editor/types/CombinatorEditor.vue";
export { default as NumberEditor } from "./components/editor/types/NumberEditor.vue";
export { default as ObjectEditor } from "./components/editor/types/ObjectEditor.vue";
export { default as OneOfEditor } from "./components/editor/types/OneOfEditor.vue";
export { default as StringEditor } from "./components/editor/types/StringEditor.vue";
export { default as DefaultKeyInput } from "./components/fallbacks/DefaultKeyInput.vue";
// Default Fallback & Slot-Aware Field Components
export { default as DefaultOneOfInput } from "./components/fallbacks/DefaultOneOfInput.vue";
export { default as DefaultTitleInput } from "./components/fallbacks/DefaultTitleInput.vue";
export { default as KeyInputField } from "./components/fallbacks/KeyInputField.vue";
export { default as OneOfInputField } from "./components/fallbacks/OneOfInputField.vue";
export { default as TitleInputField } from "./components/fallbacks/TitleInputField.vue";
export { default as TypeSelectField } from "./components/fallbacks/TypeSelectField.vue";
// Feature Dialogs
export { default as JsonValidator } from "./components/features/JsonValidator.vue";
export { default as SchemaInferencer } from "./components/features/SchemaInferencer.vue";
// Dependency-free UI Primitives
export { default as JseBadge } from "./components/primitives/JseBadge.vue";
export { default as JseButton } from "./components/primitives/JseButton.vue";
export { default as JseChip } from "./components/primitives/JseChip.vue";
export { default as JseDialog } from "./components/primitives/JseDialog.vue";
export { default as JseInput } from "./components/primitives/JseInput.vue";
export { default as JseNumberInput } from "./components/primitives/JseNumberInput.vue";
export { default as JseSelect } from "./components/primitives/JseSelect.vue";
export { default as JseSwitch } from "./components/primitives/JseSwitch.vue";
// Independent UI Definition Editor
export { default as UiSchemaEditor } from "./components/ui-schema/UiSchemaEditor.vue";
// Composables & Registry
export type {
  EditorComponents,
  ProvideEditorRegistryOptions,
  ResolvedEditorRegistry,
} from "./composables/useEditorComponents.ts";
export {
  EditorComponentsKey,
  provideEditorComponents,
  resolveKeyWidget,
  resolveOneOfWidget,
  resolvePathUiSchema,
  resolveTitleWidget,
  resolveTypeWidget,
  toRawComponent,
  useEditorComponents,
} from "./composables/useEditorComponents.ts";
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
// Vue PropsSchema Extractors (Runtime + vue-component-meta adapter)
export {
  createVueRuntimePropsExtractor,
  type VueComponentMetaProperty,
  type VueComponentMetaSchema,
  type VueRuntimeExtractorOptions,
  vueComponentMetaToPropsSchema,
} from "./extractors/vuePropsExtractor.ts";
