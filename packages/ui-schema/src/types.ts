import type {
  EditorFieldType,
  JSONSchema,
  ObjectJSONSchema,
  OneOfOption,
  OneOfValueType,
  ValidationResult,
} from "@jse/core";

/** Patch payload for schema.title / schema.description owned by a key widget. */
export interface KeyInputMetaPatch {
  /** Pass `""` to clear. Omit to leave unchanged. */
  title?: string;
  /** Pass `""` to clear. Omit to leave unchanged. */
  description?: string;
}

/** Framework-agnostic context passed to property-key input widgets. */
export interface KeyInputContext {
  modelValue: string;
  path: string[];
  mode: "create" | "rename";
  existingKeys: string[];
  disabled?: boolean;
  placeholder?: string;
  uiOptions?: Record<string, unknown>;
  /** Current `schema.title` (empty string when unset). */
  title?: string;
  /** Current `schema.description` (empty string when unset). */
  description?: string;
  onUpdate: (newKey: string) => void;
  /**
   * Let a custom key widget write `title` / `description` itself.
   * When the host hides built-in title/description UI (`hidePropertyMeta`),
   * this is the supported way to update those fields.
   */
  onUpdateMeta?: (meta: KeyInputMetaPatch) => void;
  onCommit?: () => void;
  onCancel?: () => void;
}

/** Framework-agnostic context passed to schema.title input widgets. */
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

/** Framework-agnostic context passed to oneOf choice / dictionary importer widgets. */
export interface OneOfInputContext {
  options: OneOfOption[];
  valueType: OneOfValueType;
  path: string[];
  schema: JSONSchema;
  readOnly?: boolean;
  uiOptions?: Record<string, unknown>;
  /**
   * Replace the entire labeled `oneOf` branch list in a single atomic store commit.
   * Pass `undefined` to clear choices, or `[]` in dedicated oneOf mode.
   */
  onUpdate: (nextOptions: OneOfOption[] | undefined) => void;
}

/** Framework-agnostic context passed to field type selector widgets. */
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

/** RJSF-inspired path-level UI directives for the schema editor. */
export interface EditorUiSchemaNode<TComponent = unknown> {
  "ui:keyWidget"?: string | TComponent;
  "ui:titleWidget"?: string | TComponent;
  "ui:oneOfWidget"?: string | TComponent;
  "ui:typeWidget"?: string | TComponent;
  "ui:readonly"?: boolean;
  "ui:placeholder"?: string;
  "ui:classNames"?: string;
  "ui:options"?: Record<string, unknown>;
  "ui:globalOptions"?: Record<string, unknown>;
  /**
   * When true, hide built-in title/description controls for this path.
   * Custom key widgets should write them via `KeyInputContext.onUpdateMeta`.
   */
  "ui:hidePropertyMeta"?: boolean;
}

/** Recursive path-keyed UI definition decoupled from JSON Schema data structure. */
export type EditorUiSchema<TComponent = unknown> = EditorUiSchemaNode<TComponent> & {
  "*"?: EditorUiSchema<TComponent>;
  [propertyName: string]:
    | EditorUiSchema<TComponent>
    | EditorUiSchemaNode<TComponent>[keyof EditorUiSchemaNode<TComponent>]
    | undefined;
};

export interface EditorWidgets<TComponent = unknown> {
  keyInput?: TComponent;
  titleInput?: TComponent;
  oneOfInput?: TComponent;
  typeSelector?: TComponent;
  [widgetName: string]: TComponent | undefined;
}

export interface EditorTemplates<TComponent = unknown> {
  propertyRow?: TComponent;
  fieldList?: TComponent;
  [templateName: string]: TComponent | undefined;
}

export interface EditorFields<TComponent = unknown> {
  string?: TComponent;
  number?: TComponent;
  integer?: TComponent;
  boolean?: TComponent;
  enum?: TComponent;
  oneOf?: TComponent;
  anyOf?: TComponent;
  allOf?: TComponent;
  object?: TComponent;
  array?: TComponent;
  [fieldName: string]: TComponent | undefined;
}

/** Unified RJSF-style component registry shared across Vue, React, and Solid. */
export interface EditorRegistry<TComponent = unknown> {
  widgets?: EditorWidgets<TComponent>;
  templates?: EditorTemplates<TComponent>;
  fields?: EditorFields<TComponent>;
}

/** Composable theme pack bundling tokens, slot classes, and optional registry overrides. */
export interface EditorThemePreset<TComponent = unknown> {
  name?: string;
  tokens?: Record<string, string>;
  classes?: EditorThemeClasses;
  registry?: EditorRegistry<TComponent>;
}

export type ComponentKind = "widget" | "field" | "template";

/**
 * Component-as-Function registration entry.
 * Every registered UI component declares an explicit `propsSchema` (JSON Schema) describing
 * the `ui:options` / configuration parameters it accepts.
 */
export interface ComponentDefinition<TComponent = unknown> {
  name: string;
  kind: ComponentKind;
  /** Target extension slot (e.g. `"keyInput"`, `"titleInput"`, `"oneOfInput"`, `"typeSelector"`). */
  slot?: string;
  title?: string;
  description?: string;
  /** Explicit JSON Schema describing the component's configurable options (`ui:options`). */
  propsSchema?: ObjectJSONSchema;
  /** Default `ui:options` matching `propsSchema`. */
  defaultOptions?: Record<string, unknown>;
  /** Framework-specific component implementation. */
  component: TComponent;
}

/** Pure-JSON serializable manifest entry emitted by `decompileToManifest()` (no component functions). */
export interface ComponentManifestItem {
  name: string;
  kind: ComponentKind;
  slot?: string;
  title?: string;
  description?: string;
  propsSchema: ObjectJSONSchema;
  defaultOptions?: Record<string, unknown>;
}

/** Flattened editable row produced by `decompileUiSchemaToEntries()`. */
export interface UiSchemaEntry<TComponent = unknown> {
  path: string[];
  directives: EditorUiSchemaNode<TComponent>;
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

/**
 * Normalized docgen descriptor independent of any specific docgen tool
 * (`vue-component-meta`, `vue-docgen-api`, `react-docgen`, `react-docgen-typescript`, or runtime).
 */
export interface DocgenPropDescriptor {
  name: string;
  description?: string;
  required?: boolean;
  defaultValue?: unknown;
  /** Normalized kind inferred by the framework extractor. */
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
  /** Concrete literal values when `kind === "oneOf"`. */
  oneOfValues?: unknown[];
  /** Element descriptor when `kind === "array"`. */
  items?: Omit<DocgenPropDescriptor, "name">;
  /** Member descriptors when `kind === "union"`. */
  unionMembers?: Array<Omit<DocgenPropDescriptor, "name">>;
  /** Nested properties when `kind === "object"`. */
  properties?: DocgenPropDescriptor[];
  /** Raw source type string (for diagnostics/descriptions). */
  rawType?: string;
  /** Skip props marked global or internal (e.g., Vue `$attrs`, `KeyInputContext` callbacks). */
  internal?: boolean;
}

/**
 * Optional framework-specific decompiler adapter interface.
 * Implement per framework (Vue via `vue-component-meta` / runtime, React via `react-docgen-typescript`, etc.).
 */
export interface PropsSchemaExtractor<TComponent = unknown> {
  readonly framework: string;
  extractPropsSchema(component: TComponent): PropsSchemaExtractionResult | null;
}

export interface UiSchemaValidationIssue {
  path: string[];
  widgetName: string;
  result: ValidationResult;
}
