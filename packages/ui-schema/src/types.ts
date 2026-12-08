import type {
  EditorFieldType,
  JSONSchema,
  OneOfOption,
  OneOfValueType,
} from "@jse/core";

/** Patch payload for schema.title / schema.description owned by a key renderer. */
export interface KeyInputMetaPatch {
  /** Pass `""` to clear. Omit to leave unchanged. */
  title?: string;
  /** Pass `""` to clear. Omit to leave unchanged. */
  description?: string;
}

/** Framework-agnostic context passed to property-key input renderers. */
export interface KeyInputContext {
  modelValue: string;
  path: string[];
  mode: "create" | "rename";
  existingKeys: string[];
  disabled?: boolean;
  placeholder?: string;
  uiOptions?: Record<string, unknown>;
  title?: string;
  description?: string;
  onUpdate: (newKey: string) => void;
  onUpdateMeta?: (meta: KeyInputMetaPatch) => void;
  onCommit?: () => void;
  onCancel?: () => void;
}

/** Framework-agnostic context passed to schema.title input renderers. */
export interface TitleInputContext {
  modelValue: string;
  path: string[];
  mode: "create" | "edit";
  disabled?: boolean;
  placeholder?: string;
  uiOptions?: Record<string, unknown>;
  onUpdate: (nextTitle: string) => void;
  onCommit?: () => void;
  onCancel?: () => void;
}

/** Framework-agnostic context passed to oneOf choice / dictionary importer renderers. */
export interface OneOfInputContext {
  options: OneOfOption[];
  valueType: OneOfValueType;
  path: string[];
  schema: JSONSchema;
  readOnly?: boolean;
  uiOptions?: Record<string, unknown>;
  onUpdate: (nextOptions: OneOfOption[] | undefined) => void;
}

/** Framework-agnostic context passed to field type selector renderers. */
export interface TypeSelectorContext {
  modelValue: EditorFieldType;
  options: EditorFieldType[];
  path: string[];
  readOnly?: boolean;
  uiOptions?: Record<string, unknown>;
  onUpdate: (nextType: EditorFieldType) => void;
}

/** Semantic slot class overrides merged via `tailwind-merge`. */
export interface EditorThemeClasses {
  root?: string;
  header?: string;
  panel?: string;
  row?: string;
  rowExpanded?: string;
  button?: string;
  buttonPrimary?: string;
  input?: string;
  select?: string;
  badge?: string;
  chip?: string;
  dialog?: string;
}

/** Editor concern used for tester matching (JSON Forms–style). */
export type EditorSlot =
  | "keyInput"
  | "titleInput"
  | "oneOfInput"
  | "typeSelector"
  | "field";

/** Context passed to testers and dispatch. */
export interface EditorRenderContext {
  slot: EditorSlot;
  path: string[];
  schema: JSONSchema;
  fieldType?: EditorFieldType;
  uiNode?: EditorUiSchemaNode;
  mode?: "create" | "rename" | "edit";
}

/** `(ctx) => rank`; use `NOT_APPLICABLE` (-1) when the renderer cannot handle `ctx`. */
export type RankedTester = (ctx: EditorRenderContext) => number;

/**
 * Single registration unit (JSON Forms–style renderer entry).
 * Host-owned widget parameters travel via `ui:options` / component props — not a
 * library-managed `propsSchema` meta-edit loop.
 */
export interface EditorRendererEntry<TComponent = unknown> {
  name: string;
  renderer: TComponent;
  tester: RankedTester;
  title?: string;
  description?: string;
  defaultOptions?: Record<string, unknown>;
}

/** Path-level UI directives for the schema editor. */
export interface EditorUiSchemaNode {
  /** Force a registered renderer by `name`. */
  "ui:renderer"?: string;
  "ui:readonly"?: boolean;
  "ui:placeholder"?: string;
  "ui:classNames"?: string;
  "ui:options"?: Record<string, unknown>;
  "ui:globalOptions"?: Record<string, unknown>;
  /**
   * When true, hide built-in title/description controls for this path.
   * Custom key renderers should write them via `KeyInputContext.onUpdateMeta`.
   */
  "ui:hidePropertyMeta"?: boolean;
}

/** Recursive path-keyed UI definition decoupled from JSON Schema data structure. */
export type EditorUiSchema = EditorUiSchemaNode & {
  "*"?: EditorUiSchema;
  [propertyName: string]:
    | EditorUiSchema
    | EditorUiSchemaNode[keyof EditorUiSchemaNode]
    | undefined;
};

/** Theme pack: tokens + classes + ordered renderer contributions. */
export interface EditorThemePreset<TComponent = unknown> {
  name?: string;
  tokens?: Record<string, string>;
  classes?: EditorThemeClasses;
  renderers?: EditorRendererEntry<TComponent>[];
}

/** Flattened row produced by `decompileUiSchemaToEntries()`. */
export interface UiSchemaEntry {
  path: string[];
  directives: EditorUiSchemaNode;
}
