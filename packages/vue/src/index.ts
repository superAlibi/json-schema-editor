import "./styles/editor.css";

// Re-export key @jse/core types & helpers for convenience
export type {
  EditorFieldType,
  EditorThemeClasses,
  EnumInputContext,
  EnumValueType,
  JSONSchema,
  KeyInputContext,
  NewField,
  ObjectJSONSchema,
  SchemaType,
  Translation,
  ValidationError,
  ValidationResult,
  ValidationTreeNode,
} from "@jse/core";
export {
  buildValidationTree,
  createSchemaFromJson,
  createSchemaStore,
  en,
  inferSchema,
  validateJson,
  zh,
} from "@jse/core";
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
export { default as EnumEditor } from "./components/editor/types/EnumEditor.vue";
export { default as NumberEditor } from "./components/editor/types/NumberEditor.vue";
export { default as ObjectEditor } from "./components/editor/types/ObjectEditor.vue";
export { default as StringEditor } from "./components/editor/types/StringEditor.vue";
// Default Fallback Components (reusable inside custom wrappers)
export { default as DefaultEnumInput } from "./components/fallbacks/DefaultEnumInput.vue";
export { default as DefaultKeyInput } from "./components/fallbacks/DefaultKeyInput.vue";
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
// Composables & Registry
export type {
  EditorComponents,
  ResolvedEditorRegistry,
} from "./composables/useEditorComponents.ts";
export {
  EditorComponentsKey,
  provideEditorComponents,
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
