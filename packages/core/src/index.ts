export { en, type Translation, zh } from "./i18n/index.ts";
export { createSchemaFromJson, inferSchema } from "./inference/schemaInference.ts";
export {
  buildOneOfSchema,
  convertFieldType,
  deriveEditorFieldType,
  getOneOfValueType,
  normalizeOneOfOptions,
  optionLabel,
  readOneOfOptions,
  valuesToOneOfOptions,
} from "./schema/oneOf.ts";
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
  getSchemaDescription,
  isBooleanSchema,
  isObjectSchema,
  type JSONSchema,
  jsonSchemaType,
  type NewField,
  type ObjectJSONSchema,
  type OneOfOption,
  type OneOfValueType,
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
