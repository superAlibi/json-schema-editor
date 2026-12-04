import type { EditorFieldType, EnumValueType, JSONSchema } from "../schema/types.ts";

/**
 * Framework-agnostic context passed to custom property-key input widgets.
 */
export interface KeyInputContext {
  modelValue: string;
  path: string[];
  mode: "create" | "rename";
  existingKeys: string[];
  disabled?: boolean;
  placeholder?: string;
  uiOptions?: Record<string, unknown>;
  onUpdate: (newKey: string) => void;
  onCommit?: () => void;
  onCancel?: () => void;
}

/**
 * Framework-agnostic context passed to custom enum input/import widgets.
 */
export interface EnumInputContext {
  values: unknown[];
  valueType: EnumValueType;
  path: string[];
  schema: JSONSchema;
  readOnly?: boolean;
  uiOptions?: Record<string, unknown>;
  /**
   * Replace the entire `enum` array in a single atomic store commit.
   * Pass `undefined` to clear the `enum` keyword (in string/number constraint mode)
   * or `[]` to keep an empty enum list (in dedicated enum mode).
   */
  onUpdate: (newValues: unknown[] | undefined) => void;
}

/**
 * Framework-agnostic context passed to custom type selector widgets.
 */
export interface TypeSelectorContext {
  modelValue: EditorFieldType;
  options: EditorFieldType[];
  path: string[];
  readOnly?: boolean;
  uiOptions?: Record<string, unknown>;
  onUpdate: (nextType: EditorFieldType) => void;
}

/**
 * Semantic slot class overrides merged via `tailwind-merge` (`:theme` prop).
 */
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

/**
 * RJSF-inspired path-level UI directives for the schema editor itself.
 * Controls how a field's key, enum editor, or type picker renders at a specific path.
 */
export interface EditorUiSchemaNode<TComponent = unknown> {
  /** Override the property-key widget by registered widget name or direct component. */
  "ui:keyWidget"?: string | TComponent;
  /** Override the enum editor/importer widget by registered widget name or direct component. */
  "ui:enumWidget"?: string | TComponent;
  /** Override the field type selector widget by registered widget name or direct component. */
  "ui:typeWidget"?: string | TComponent;
  /** Force a specific field subtree into read-only mode. */
  "ui:readonly"?: boolean;
  /** Override placeholder copy for inputs at this path. */
  "ui:placeholder"?: string;
  /** Extra CSS / Tailwind class names applied to the property row at this path. */
  "ui:classNames"?: string;
  /** Arbitrary widget-specific options passed as `uiOptions` (mirrors RJSF `ui:options`). */
  "ui:options"?: Record<string, unknown>;
  /** Root-level options inherited by every node unless overridden (mirrors RJSF `ui:globalOptions`). */
  "ui:globalOptions"?: Record<string, unknown>;
}

/**
 * Recursive path-keyed UI schema for the schema editor.
 * Supports `"*"` wildcard at any nesting level as well as exact property names.
 */
export type EditorUiSchema<TComponent = unknown> = EditorUiSchemaNode<TComponent> & {
  "*"?: EditorUiSchema<TComponent>;
  [propertyName: string]:
    | EditorUiSchema<TComponent>
    | EditorUiSchemaNode<TComponent>[keyof EditorUiSchemaNode<TComponent>]
    | undefined;
};

/**
 * Named widget registry (mirrors RJSF `Registry.widgets`).
 * Built-in slots (`keyInput`, `enumInput`, `typeSelector`) can be replaced directly,
 * and additional named widgets can be referenced from `editorUiSchema`.
 */
export interface EditorWidgets<TComponent = unknown> {
  keyInput?: TComponent;
  enumInput?: TComponent;
  typeSelector?: TComponent;
  [widgetName: string]: TComponent | undefined;
}

/**
 * Structural layout templates replaceable by theme packs (mirrors RJSF `Registry.templates`).
 */
export interface EditorTemplates<TComponent = unknown> {
  propertyRow?: TComponent;
  fieldList?: TComponent;
  [templateName: string]: TComponent | undefined;
}

/**
 * Type-specific constraint editors replaceable by theme packs (mirrors RJSF `Registry.fields`).
 */
export interface EditorFields<TComponent = unknown> {
  string?: TComponent;
  number?: TComponent;
  integer?: TComponent;
  boolean?: TComponent;
  enum?: TComponent;
  object?: TComponent;
  array?: TComponent;
  [fieldName: string]: TComponent | undefined;
}

/**
 * Unified RJSF-style component registry shared conceptually across Vue, React, and Solid.
 */
export interface EditorRegistry<TComponent = unknown> {
  widgets?: EditorWidgets<TComponent>;
  templates?: EditorTemplates<TComponent>;
  fields?: EditorFields<TComponent>;
}

/**
 * Composable theme pack bundling CSS tokens, slot classes, and optional widget/template overrides
 * (mirrors RJSF theme packages such as `@rjsf/antd`, `@rjsf/mui`, `@rjsf/shadcn`).
 */
export interface EditorThemePreset<TComponent = unknown> {
  name?: string;
  /** Inline CSS variable overrides (e.g. `{ "--jse-accent": "#4f46e5" }`). */
  tokens?: Record<string, string>;
  /** Semantic slot class overrides merged via `tailwind-merge`. */
  classes?: EditorThemeClasses;
  /** Optional registry overrides supplied by the theme pack. */
  registry?: EditorRegistry<TComponent>;
}
