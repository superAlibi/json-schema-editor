import type {
  EditorFieldType,
  JSONSchema,
  OneOfOption,
  OneOfValueType,
} from "@jse-editor/core";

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

/**
 * Props shape for the built-in Choice option-list control (`DefaultOneOfInput`)
 * and host-built enum `typePanel`s that reuse it. Not a registry slot.
 */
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

/**
 * Framework-agnostic context for per-type expansion panels (`typePanel` slot).
 * Hosts own widget state; the editor only provide/injects this render context.
 * Vue adapters may surface `onChange` as a `change` emit — same contract.
 */
export interface TypePanelContext {
  schema: JSONSchema;
  path: string[];
  fieldType: EditorFieldType;
  readOnly?: boolean;
  uiOptions?: Record<string, unknown>;
  onChange: (nextSchema: JSONSchema) => void;
}

/**
 * Full property-row chrome (`label` slot). Replaces expand + key/title/type/required/delete.
 * When a custom `label` wins, `LABEL_CHILD_SLOTS` (incl. `expandSymbol`) are not dispatched;
 * use `expanded` / `canExpand` / `onToggleExpand` if the custom label still needs expand UX.
 */
export interface PropertyLabelContext {
  name: string;
  title: string;
  description: string;
  path: string[];
  schema: JSONSchema;
  fieldType: EditorFieldType;
  typeOptions: EditorFieldType[];
  required: boolean;
  existingKeys: string[];
  /** Whether the property body is expanded. */
  expanded: boolean;
  /** Whether expand is meaningful (type panel and/or property meta). */
  canExpand: boolean;
  readOnly?: boolean;
  errorCount?: number;
  uiOptions?: Record<string, unknown>;
  onRename: (newKey: string) => boolean | void;
  onUpdateMeta: (meta: KeyInputMetaPatch) => void;
  onTypeChange: (nextType: EditorFieldType) => void;
  onRequiredToggle: () => void;
  onDelete: () => void;
  onToggleExpand: () => void;
}

/**
 * Context for the property-row expand chevron (`expandSymbol` slot).
 * Dispatched only when no custom `label` is active (see `LABEL_CHILD_SLOTS`).
 */
export interface ExpandSymbolContext {
  expanded: boolean;
  canExpand: boolean;
  path: string[];
  readOnly?: boolean;
  uiOptions?: Record<string, unknown>;
  onToggle: () => void;
}

/** Context for the required/optional toggle child slot. */
export interface RequiredToggleContext {
  required: boolean;
  path: string[];
  readOnly?: boolean;
  uiOptions?: Record<string, unknown>;
  onToggle: () => void;
}

/** Context for the property delete control child slot. */
export interface DeleteButtonContext {
  path: string[];
  readOnly?: boolean;
  uiOptions?: Record<string, unknown>;
  onDelete: () => void;
}

/**
 * Context for the string typePanel's `format` control (`stringFormat` slot).
 * Writes the standard JSON Schema `format` keyword (or clears it).
 */
export interface StringFormatContext {
  modelValue: string;
  options: Array<{ label: string; value: string }>;
  path: string[];
  schema: JSONSchema;
  readOnly?: boolean;
  uiOptions?: Record<string, unknown>;
  /** Pass `"none"` / empty to clear `format` on the schema. */
  onUpdate: (nextFormat: string) => void;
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

/**
 * Editor concern used for tester matching (JSON Forms–style).
 *
 * Hierarchy (containment):
 * ```
 * label          — optional parent; replaces entire property-row chrome
 * ├── expandSymbol
 * ├── keyInput
 * ├── titleInput
 * ├── typeSelector
 * ├── requiredToggle
 * └── deleteButton
 * typePanel      — expanded body by fieldType (sibling of label)
 * └── stringFormat   — control inside the default string typePanel (first of more)
 * ```
 *
 * When a custom `label` entry wins, none of its child slots are dispatched.
 * Type-panel control slots (e.g. `stringFormat`) are composed by the active
 * typePanel (default `StringEditor`); replacing the whole string `typePanel`
 * omits them unless the host composes those field helpers again.
 */
export type EditorSlot =
  | "label"
  | "expandSymbol"
  | "keyInput"
  | "titleInput"
  | "typeSelector"
  | "requiredToggle"
  | "deleteButton"
  | "typePanel"
  | "stringFormat";

/** Child slots suppressed when a custom `label` renderer is active. */
export const LABEL_CHILD_SLOTS = [
  "expandSymbol",
  "keyInput",
  "titleInput",
  "typeSelector",
  "requiredToggle",
  "deleteButton",
] as const satisfies readonly EditorSlot[];

/** Control slots composed inside the default string `typePanel`. */
export const STRING_PANEL_CHILD_SLOTS = ["stringFormat"] as const satisfies readonly EditorSlot[];

/**
 * Slot → renderer props/context type.
 * Host components SHOULD `defineProps<EditorSlotContextMap["…"]>()` (or the named alias).
 * `OneOfInputContext` is intentionally absent — not an `EditorSlot`.
 */
export type EditorSlotContextMap = {
  label: PropertyLabelContext;
  expandSymbol: ExpandSymbolContext;
  keyInput: KeyInputContext;
  titleInput: TitleInputContext;
  typeSelector: TypeSelectorContext;
  requiredToggle: RequiredToggleContext;
  deleteButton: DeleteButtonContext;
  typePanel: TypePanelContext;
  stringFormat: StringFormatContext;
};

/** Context passed to testers and dispatch. */
export interface EditorRenderContext {
  slot: EditorSlot;
  path: string[];
  schema: JSONSchema;
  fieldType?: EditorFieldType;
  mode?: "create" | "rename" | "edit";
}

/** `(ctx) => rank`; use `NOT_APPLICABLE` (-1) when the renderer cannot handle `ctx`. */
export type RankedTester = (ctx: EditorRenderContext) => number;

/**
 * Single registration unit (JSON Forms–style renderer entry).
 * Host-owned widget parameters travel via `defaultOptions` / component props — not a
 * path-level EditorUiSchema or library-managed `propsSchema` meta-edit loop.
 */
export interface EditorRendererEntry<TComponent = unknown> {
  name: string;
  renderer: TComponent;
  tester: RankedTester;
  title?: string;
  description?: string;
  defaultOptions?: Record<string, unknown>;
}

/** Theme pack: tokens + classes + ordered renderer contributions. */
export interface EditorThemePreset<TComponent = unknown> {
  name?: string;
  tokens?: Record<string, string>;
  classes?: EditorThemeClasses;
  renderers?: EditorRendererEntry<TComponent>[];
}
