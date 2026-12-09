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

export { AddFieldButton } from "./components/editor/AddFieldButton.tsx";
export { JsonSchemaEditor } from "./components/editor/JsonSchemaEditor.tsx";
/** Standalone black JSON preview (CodeMirror: highlight + line numbers). */
export { JsonSchemaPreview } from "./components/editor/JsonSchemaPreview.tsx";
/** @deprecated Use `JsonSchemaPreview`. */
export { JsonSchemaPreview as JsonSchemaSourcePanel } from "./components/editor/JsonSchemaPreview.tsx";
export { SchemaFieldList } from "./components/editor/SchemaFieldList.tsx";
export { SchemaPropertyEditor } from "./components/editor/SchemaPropertyEditor.tsx";
export { SchemaTypeSelector } from "./components/editor/SchemaTypeSelector.tsx";
export { SchemaVisualEditor } from "./components/editor/SchemaVisualEditor.tsx";
export { TypeDropdown } from "./components/editor/TypeDropdown.tsx";
export { TypeEditor } from "./components/editor/TypeEditor.tsx";
export { ArrayEditor } from "./components/editor/types/ArrayEditor.tsx";
export { BooleanEditor } from "./components/editor/types/BooleanEditor.tsx";
export { CombinatorEditor } from "./components/editor/types/CombinatorEditor.tsx";
export { NumberEditor } from "./components/editor/types/NumberEditor.tsx";
export { ObjectEditor } from "./components/editor/types/ObjectEditor.tsx";
export { OneOfEditor } from "./components/editor/types/OneOfEditor.tsx";
export { RefEditor } from "./components/editor/types/RefEditor.tsx";
export { StringEditor } from "./components/editor/types/StringEditor.tsx";
export { DefaultDeleteButton } from "./components/fallbacks/DefaultDeleteButton.tsx";
export { DefaultExpandSymbol } from "./components/fallbacks/DefaultExpandSymbol.tsx";
export { DefaultKeyInput } from "./components/fallbacks/DefaultKeyInput.tsx";
export { DefaultOneOfInput } from "./components/fallbacks/DefaultOneOfInput.tsx";
export { DefaultRequiredToggle } from "./components/fallbacks/DefaultRequiredToggle.tsx";
export { DefaultStringFormatSelect } from "./components/fallbacks/DefaultStringFormatSelect.tsx";
export { DefaultTitleInput } from "./components/fallbacks/DefaultTitleInput.tsx";
export { DeleteButtonField } from "./components/fallbacks/DeleteButtonField.tsx";
export { ExpandSymbolField } from "./components/fallbacks/ExpandSymbolField.tsx";
export { KeyInputField } from "./components/fallbacks/KeyInputField.tsx";
export { RequiredToggleField } from "./components/fallbacks/RequiredToggleField.tsx";
export { StringFormatField } from "./components/fallbacks/StringFormatField.tsx";
export { TitleInputField } from "./components/fallbacks/TitleInputField.tsx";
export { TypeSelectField } from "./components/fallbacks/TypeSelectField.tsx";
export { JsonValidator } from "./components/features/JsonValidator.tsx";
export { SchemaInferencer } from "./components/features/SchemaInferencer.tsx";
export { JseBadge } from "./components/primitives/JseBadge.tsx";
export { JseButton } from "./components/primitives/JseButton.tsx";
export { JseChip } from "./components/primitives/JseChip.tsx";
export { JseDialog } from "./components/primitives/JseDialog.tsx";
export { JseInput } from "./components/primitives/JseInput.tsx";
export { JseNumberInput } from "./components/primitives/JseNumberInput.tsx";
export { JseSelect } from "./components/primitives/JseSelect.tsx";
export { JseSwitch } from "./components/primitives/JseSwitch.tsx";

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
export { createDefaultEditorRenderers } from "./renderers/defaultRenderers.ts";
