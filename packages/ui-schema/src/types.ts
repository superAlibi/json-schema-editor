import type {
  EditorFieldType,
  JSONSchema,
  ObjectJSONSchema,
  OneOfOption,
  OneOfValueType,
  ValidationResult,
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
 * Single registration unit (JSON Forms renderer entry + optional propsSchema).
 */
export interface EditorRendererEntry<TComponent = unknown> {
  name: string;
  renderer: TComponent;
  tester: RankedTester;
  title?: string;
  description?: string;
  /** JSON Schema describing configurable `ui:options`. */
  propsSchema?: ObjectJSONSchema;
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

/** Anything that can resolve a propsSchema (explicit or via extractor). */
export interface PropsSchemaSource<TComponent = unknown> {
  name: string;
  propsSchema?: ObjectJSONSchema;
  component: TComponent;
}

/** Pure-JSON serializable manifest entry (no component functions). */
export interface RendererManifestItem {
  name: string;
  title?: string;
  description?: string;
  propsSchema: ObjectJSONSchema;
  defaultOptions?: Record<string, unknown>;
}

/** Flattened editable row produced by `decompileUiSchemaToEntries()`. */
export interface UiSchemaEntry {
  path: string[];
  directives: EditorUiSchemaNode;
}

/** Diagnostic emitted when static/runtime extraction encounters non-JSON-Schema types. */
export interface PropsSchemaDiagnostic {
  propName: string;
  code:
    | "skipped-function"
    | "skipped-slot"
    | "skipped-internal"
    | "opaque-type"
    | "union-degraded"
    | "generic-erased";
  rawType?: string;
  message: string;
}

export interface PropsSchemaExtractionResult {
  schema: ObjectJSONSchema;
  diagnostics: PropsSchemaDiagnostic[];
}

export interface DocgenPropDescriptor {
  name: string;
  description?: string;
  required?: boolean;
  defaultValue?: unknown;
  kind:
    | "string"
    | "number"
    | "integer"
    | "boolean"
    | "oneOf"
    | "array"
    | "object"
    | "union"
    | "function"
    | "slot"
    | "unknown";
  oneOfValues?: unknown[];
  items?: Omit<DocgenPropDescriptor, "name">;
  unionMembers?: Array<Omit<DocgenPropDescriptor, "name">>;
  properties?: DocgenPropDescriptor[];
  rawType?: string;
  internal?: boolean;
}

export interface PropsSchemaExtractor<TComponent = unknown> {
  readonly framework: string;
  extractPropsSchema(component: TComponent): PropsSchemaExtractionResult | null;
}

export interface UiSchemaValidationIssue {
  path: string[];
  widgetName: string;
  result: ValidationResult;
}
