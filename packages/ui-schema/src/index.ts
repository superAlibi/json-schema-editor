export { cloneJson } from "./cloneJson.ts";
export {
  docgenPropsToJsonSchema,
  mergePropsSchemas,
  resolveComponentPropsSchema,
} from "./decompiler.ts";
export { dispatchRenderer, mergeRendererEntries } from "./dispatch.ts";
export {
  type CreateRendererRegistryOptions,
  createRendererRegistry,
  defineRendererEntry,
  type RendererRegistry,
} from "./registry.ts";
export {
  createUiSchemaStore,
  type UiSchemaListener,
  type UiSchemaStore,
} from "./store.ts";
export {
  always,
  and,
  describeSchemaType,
  fieldTypeIs,
  isSlot,
  NOT_APPLICABLE,
  not,
  optionIs,
  or,
  pathEndsWith,
  rankWith,
  schemaHasRef,
  schemaTypeIs,
  uiRendererIs,
  type ContextPredicate,
} from "./testers.ts";
export type {
  DocgenPropDescriptor,
  EditorRenderContext,
  EditorRendererEntry,
  EditorSlot,
  EditorThemeClasses,
  EditorThemePreset,
  EditorUiSchema,
  EditorUiSchemaNode,
  KeyInputContext,
  KeyInputMetaPatch,
  OneOfInputContext,
  PropsSchemaDiagnostic,
  PropsSchemaExtractionResult,
  PropsSchemaExtractor,
  PropsSchemaSource,
  RankedTester,
  RendererManifestItem,
  TitleInputContext,
  TypeSelectorContext,
  UiSchemaEntry,
  UiSchemaValidationIssue,
} from "./types.ts";
export {
  compileEntriesToUiSchema,
  decompileUiSchemaToEntries,
  mergeThemePresets,
  resolveUiSchemaAtPath,
} from "./uiSchema.ts";
