export { cloneJson } from "./cloneJson.ts";
export { dispatchRenderer, mergeRendererEntries } from "./dispatch.ts";
export {
  type CreateRendererRegistryOptions,
  createRendererRegistry,
  defineRendererEntry,
  type RendererRegistry,
} from "./registry.ts";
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
  RankedTester,
  TitleInputContext,
  TypeSelectorContext,
  UiSchemaEntry,
} from "./types.ts";
export {
  compileEntriesToUiSchema,
  decompileUiSchemaToEntries,
  mergeThemePresets,
  resolveUiSchemaAtPath,
} from "./uiSchema.ts";
