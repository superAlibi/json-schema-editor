import type {
  EditorRegistry,
  EditorThemeClasses,
  EditorThemePreset,
  EditorUiSchema,
  EditorUiSchemaNode,
} from "./types.ts";

const UI_DIRECTIVE_KEYS = new Set([
  "ui:keyWidget",
  "ui:enumWidget",
  "ui:typeWidget",
  "ui:readonly",
  "ui:placeholder",
  "ui:classNames",
  "ui:options",
  "ui:globalOptions",
]);

function isUiSchemaBranch<TComponent>(value: unknown): value is EditorUiSchema<TComponent> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractDirectives<TComponent>(
  node: EditorUiSchema<TComponent> | undefined,
): EditorUiSchemaNode<TComponent> {
  if (!node) return {};
  const result: EditorUiSchemaNode<TComponent> = {};
  for (const key of Object.keys(node)) {
    if (UI_DIRECTIVE_KEYS.has(key)) {
      (result as Record<string, unknown>)[key] = node[key];
    }
  }
  return result;
}

function mergeNodeDirectives<TComponent>(
  base: EditorUiSchemaNode<TComponent>,
  override: EditorUiSchemaNode<TComponent>,
): EditorUiSchemaNode<TComponent> {
  const mergedOptions =
    base["ui:options"] || override["ui:options"]
      ? { ...(base["ui:options"] ?? {}), ...(override["ui:options"] ?? {}) }
      : undefined;

  const mergedClassNames = [base["ui:classNames"], override["ui:classNames"]]
    .filter(Boolean)
    .join(" ");

  return {
    ...base,
    ...override,
    ...(mergedOptions ? { "ui:options": mergedOptions } : {}),
    ...(mergedClassNames ? { "ui:classNames": mergedClassNames } : {}),
  };
}

/**
 * Resolve effective UI directives for a given schema `path` by cascading:
 * 1. Root `ui:globalOptions` + root `ui:*` defaults
 * 2. Wildcard `"*"` branch at each nesting level
 * 3. Exact segment branch at each nesting level
 *
 * Mirrors RJSF's `uiSchema` + `ui:globalOptions` resolution while remaining framework-agnostic.
 */
export function resolveUiSchemaAtPath<TComponent = unknown>(
  uiSchema: EditorUiSchema<TComponent> | undefined,
  path: string[],
): EditorUiSchemaNode<TComponent> {
  if (!uiSchema) return {};

  const globalOptions = uiSchema["ui:globalOptions"];
  let resolved: EditorUiSchemaNode<TComponent> = globalOptions
    ? { "ui:options": { ...globalOptions } }
    : {};

  resolved = mergeNodeDirectives(resolved, extractDirectives(uiSchema));

  let currentBranch: EditorUiSchema<TComponent> | undefined = uiSchema;
  for (const segment of path) {
    if (!currentBranch) break;

    const wildcard: unknown = currentBranch["*"];
    if (isUiSchemaBranch<TComponent>(wildcard)) {
      resolved = mergeNodeDirectives(resolved, extractDirectives(wildcard));
    }

    const exact: unknown = currentBranch[segment];
    if (isUiSchemaBranch<TComponent>(exact)) {
      resolved = mergeNodeDirectives(resolved, extractDirectives(exact));
      currentBranch = exact;
    } else if (isUiSchemaBranch<TComponent>(wildcard)) {
      currentBranch = wildcard;
    } else {
      currentBranch = undefined;
    }
  }

  return resolved;
}

/**
 * Resolve a widget reference (string widget name looked up in `widgets`, or direct component).
 */
export function resolveWidgetRef<TComponent>(
  spec: string | TComponent | undefined,
  widgets: Record<string, TComponent | undefined> | undefined,
): TComponent | undefined {
  if (spec === undefined) return undefined;
  if (typeof spec === "string") {
    return widgets?.[spec];
  }
  return spec;
}

/**
 * Merge multiple RJSF-style registries left-to-right (later entries win).
 */
export function mergeEditorRegistries<TComponent>(
  ...registries: Array<EditorRegistry<TComponent> | undefined>
): Required<EditorRegistry<TComponent>> {
  const widgets: Record<string, TComponent | undefined> = {};
  const templates: Record<string, TComponent | undefined> = {};
  const fields: Record<string, TComponent | undefined> = {};

  for (const reg of registries) {
    if (!reg) continue;
    if (reg.widgets) {
      for (const [key, value] of Object.entries(reg.widgets)) {
        if (value !== undefined) widgets[key] = value;
      }
    }
    if (reg.templates) {
      for (const [key, value] of Object.entries(reg.templates)) {
        if (value !== undefined) templates[key] = value;
      }
    }
    if (reg.fields) {
      for (const [key, value] of Object.entries(reg.fields)) {
        if (value !== undefined) fields[key] = value;
      }
    }
  }

  return { widgets, templates, fields };
}

/**
 * Merge theme presets and ad-hoc slot classes left-to-right.
 */
export function mergeThemePresets<TComponent>(
  preset: EditorThemePreset<TComponent> | undefined,
  classesOverride: EditorThemeClasses | undefined,
): {
  tokens: Record<string, string>;
  classes: EditorThemeClasses;
  registry: EditorRegistry<TComponent> | undefined;
} {
  return {
    tokens: { ...(preset?.tokens ?? {}) },
    classes: { ...(preset?.classes ?? {}), ...(classesOverride ?? {}) },
    registry: preset?.registry,
  };
}
