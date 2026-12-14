import "./styles/editor.css";
import "./styles/shadcn.css";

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

/** Re-export framework wiring from `@jse-editor/react` for a single import path. */
export type {
  PropertyExpandApi,
  PropertyNodeInfo,
  ProvideEditorRenderersOptions,
  ReactRenderer,
  ReactSchemaStore,
  ResolvedEditorRenderers,
} from "@jse-editor/react";
export {
  canExpandPropertyBody,
  createReactSchemaStore,
  DEFAULT_TYPE_SELECTOR_NAME,
  dispatchAtPath,
  EditorRenderersContext,
  EditorRenderersProvider,
  hasCustomLabel,
  mergeThemeClass,
  propertyPathKey,
  PropertyExpandContext,
  PropertyExpandProvider,
  resolveLabelEntry,
  resolveTypePanelEntry,
  SchemaStoreContext,
  SchemaStoreProvider,
  shouldHidePropertyMeta,
  ThemeClassesContext,
  ThemeClassesProvider,
  TranslationContext,
  TranslationProvider,
  useControlledSchemaStore,
  useEditorRenderers,
  useOptionalPropertyExpand,
  useOptionalSchemaStore,
  usePropertyExpand,
  usePropertyExpanded,
  usePropertyNode,
  useSchemaAtPath,
  useSchemaSnapshot,
  useSchemaStore,
  useThemeClasses,
  useTranslation,
} from "@jse-editor/react";

export { AddFieldButton } from "./components/editor/AddFieldButton.tsx";
export { JsonSchemaEditor } from "./components/editor/JsonSchemaEditor.tsx";
export type { JsonSchemaEditorProps } from "./components/editor/JsonSchemaEditor.tsx";
export { SchemaVisualEditor } from "./components/editor/SchemaVisualEditor.tsx";
export type { SchemaVisualEditorProps } from "./components/editor/SchemaVisualEditor.tsx";
export { TypeDropdown } from "./components/editor/TypeDropdown.tsx";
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
  AddFieldButtonProvider,
  useAddFieldButton,
} from "@jse-editor/react";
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

export {
  createDefaultEditorRenderers,
  createShadcnEditorRenderers,
} from "./renderers/defaultRenderers.ts";
