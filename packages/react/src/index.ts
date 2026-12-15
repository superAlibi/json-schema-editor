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
  ReactRenderer,
} from "./hooks/useEditorRenderers.ts";
export {
  canExpandPropertyBody,
  DEFAULT_TYPE_SELECTOR_NAME,
  dispatchAtPath,
  EditorRenderersContext,
  EditorRenderersProvider,
  hasCustomLabel,
  resolveLabelEntry,
  resolveTypePanelEntry,
  shouldHidePropertyMeta,
  useEditorRenderers,
} from "./hooks/useEditorRenderers.ts";
export type { PropertyExpandApi } from "./hooks/usePropertyExpand.ts";
export {
  pathKey as propertyPathKey,
  pathKey,
  PropertyExpandContext,
  PropertyExpandProvider,
  useOptionalPropertyExpand,
  usePropertyExpand,
  usePropertyExpanded,
} from "./hooks/usePropertyExpand.ts";
export type { PropertyNodeInfo } from "./hooks/useSchemaAtPath.ts";
export { usePropertyNode, useSchemaAtPath } from "./hooks/useSchemaAtPath.ts";
export type { ReactSchemaStore } from "./hooks/useSchemaStore.ts";
export {
  createReactSchemaStore,
  SchemaStoreContext,
  SchemaStoreProvider,
  useControlledSchemaStore,
  useOptionalSchemaStore,
  useSchemaSnapshot,
  useSchemaStore,
} from "./hooks/useSchemaStore.ts";
export {
  mergeThemeClass,
  ThemeClassesContext,
  ThemeClassesProvider,
  useThemeClasses,
} from "./hooks/useThemeClasses.ts";
export {
  TranslationContext,
  TranslationProvider,
  useTranslation,
} from "./hooks/useTranslation.ts";

export {
  AddFieldButtonContext,
  AddFieldButtonProvider,
  useAddFieldButton,
} from "./chrome.tsx";
export type { AddFieldButtonHandle, AddFieldButtonProps } from "./chrome.tsx";
export type {
  VisualToolbarActionHandlers,
  VisualToolbarActions,
  VisualToolbarComponents,
  VisualToolbarRenderProp,
  VisualToolbarSlotProps,
  VisualToolbarState,
} from "./visualToolbar.ts";

/** Layout shell + slot dispatchers (concrete widgets live in theme packs). */
export { JsonSchemaEditor } from "./components/editor/JsonSchemaEditor.tsx";
export type { JsonSchemaEditorProps } from "./components/editor/JsonSchemaEditor.tsx";
export { JsonSchemaPreview } from "./components/editor/JsonSchemaPreview.tsx";
/** @deprecated Use `JsonSchemaPreview`. */
export { JsonSchemaPreview as JsonSchemaSourcePanel } from "./components/editor/JsonSchemaPreview.tsx";
export { SchemaFieldList } from "./components/editor/SchemaFieldList.tsx";
export { SchemaPropertyEditor } from "./components/editor/SchemaPropertyEditor.tsx";
export { SchemaTypeSelector } from "./components/editor/SchemaTypeSelector.tsx";
export { SchemaVisualEditor } from "./components/editor/SchemaVisualEditor.tsx";
export type { SchemaVisualEditorProps } from "./components/editor/SchemaVisualEditor.tsx";
export { TypeEditor } from "./components/editor/TypeEditor.tsx";
export { DeleteButtonField } from "./components/fallbacks/DeleteButtonField.tsx";
export { ExpandSymbolField } from "./components/fallbacks/ExpandSymbolField.tsx";
export { KeyInputField } from "./components/fallbacks/KeyInputField.tsx";
export { RequiredToggleField } from "./components/fallbacks/RequiredToggleField.tsx";
export { StringFormatField } from "./components/fallbacks/StringFormatField.tsx";
export { TitleInputField } from "./components/fallbacks/TitleInputField.tsx";
export { TypeSelectField } from "./components/fallbacks/TypeSelectField.tsx";
