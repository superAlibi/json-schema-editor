import type { EnumValueType, JSONSchema } from "../schema/types.ts";

/**
 * Framework-agnostic context passed to custom property-key input components.
 */
export interface KeyInputContext {
  modelValue: string;
  path: string[];
  mode: "create" | "rename";
  existingKeys: string[];
  disabled?: boolean;
  placeholder?: string;
  onUpdate: (newKey: string) => void;
  onCommit?: () => void;
  onCancel?: () => void;
}

/**
 * Framework-agnostic context passed to custom enum input/import components.
 */
export interface EnumInputContext {
  values: unknown[];
  valueType: EnumValueType;
  path: string[];
  schema: JSONSchema;
  readOnly?: boolean;
  /**
   * Replace the entire `enum` array in a single atomic store commit.
   * Pass `undefined` to clear the `enum` keyword (in string/number constraint mode)
   * or `[]` to keep an empty enum list (in dedicated enum mode).
   */
  onUpdate: (newValues: unknown[] | undefined) => void;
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
