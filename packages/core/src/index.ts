export type {
  EditorFields,
  EditorRegistry,
  EditorTemplates,
  EditorThemeClasses,
  EditorThemePreset,
  EditorUiSchema,
  EditorUiSchemaNode,
  EditorWidgets,
  EnumInputContext,
  KeyInputContext,
  TypeSelectorContext,
} from "./extensions/types.ts";
export {
  mergeEditorRegistries,
  mergeThemePresets,
  resolveUiSchemaAtPath,
  resolveWidgetRef,
} from "./extensions/uiSchema.ts";
export { en, type Translation, zh } from "./i18n/index.ts";
export { createSchemaFromJson, inferSchema } from "./inference/schemaInference.ts";
export {
  convertFieldType,
  deriveEditorFieldType,
  getEnumValueType,
  normalizeEnumValues,
} from "./schema/enum.ts";
export {
  cloneSchema,
  createFieldSchema,
  deleteDeep,
  getArrayItemsSchema,
  getExistingKeysAtPath,
  getSchemaProperties,
  getSubSchema,
  navigateToPath,
  renameDeep,
  renameDeepSafe,
  setDeep,
  setRequiredDeep,
  validateFieldName,
} from "./schema/operations.ts";
export {
  asObjectSchema,
  baseSchema,
  type EditorFieldType,
  type EnumValueType,
  getSchemaDescription,
  isBooleanSchema,
  isObjectSchema,
  type JSONSchema,
  jsonSchemaType,
  type NewField,
  type ObjectJSONSchema,
  type SchemaPropertyItem,
  type SchemaType,
  simpleTypes,
  withObjectSchema,
} from "./schema/types.ts";
export {
  createSchemaStore,
  type SchemaStore,
  type SchemaStoreListener,
  type SchemaStoreOptions,
} from "./store/schemaStore.ts";
export { cn, getTypeBadgeClass, getTypeLabel } from "./utils/typeMeta.ts";
export {
  createAjvValidator,
  extractErrorPosition,
  findLineNumberForPath,
  type SchemaValidator,
  type ValidationError,
  type ValidationResult,
  validateJson,
} from "./validation/jsonValidator.ts";
export {
  buildValidationTree,
  getTypeValidation,
  type TypeValidationResult,
  type ValidationTreeNode,
  validateSchemaByType,
} from "./validation/validationTree.ts";
