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
  or,
  pathEndsWith,
  rankWith,
  schemaHasRef,
  schemaTypeIs,
  type ContextPredicate,
} from "./testers.ts";
export type {
  EditorRenderContext,
  EditorRendererEntry,
  EditorSlot,
  EditorThemeClasses,
  EditorThemePreset,
  KeyInputContext,
  KeyInputMetaPatch,
  OneOfInputContext,
  RankedTester,
  TitleInputContext,
  TypePanelContext,
  TypeSelectorContext,
} from "./types.ts";
export { mergeThemePresets } from "./uiSchema.ts";
