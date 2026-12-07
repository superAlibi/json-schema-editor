import { cn } from "@jse/core";
import type {
  EditorRegistry,
  EditorThemeClasses,
  EditorThemePreset,
  EditorUiSchema,
  EditorUiSchemaNode,
  UiSchemaEntry,
} from "./types.js";

const UI_DIRECTIVE_KEYS = new Set<string>([
  "ui:keyWidget",
  "ui:titleWidget",
  "ui:oneOfWidget",
  "ui:typeWidget",
  "ui:readonly",
  "ui:placeholder",
  "ui:classNames",
  "ui:options",
  "ui:globalOptions",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeGlobalOptions(
  parentGlobal: Record<string, unknown> | undefined,
  nodeGlobal: Record<string, unknown> | undefined,
): Record<string, unknown> | undefined {
  if (!parentGlobal && !nodeGlobal) return undefined;
  return { ...(parentGlobal ?? {}), ...(nodeGlobal ?? {}) };
}

function extractNodeDirectives<TComponent>(
  node: EditorUiSchema<TComponent> | undefined,
): EditorUiSchemaNode<TComponent> {
  if (!node || !isRecord(node)) return {};
  const result: EditorUiSchemaNode<TComponent> = {};
  if (node["ui:keyWidget"] !== undefined) result["ui:keyWidget"] = node["ui:keyWidget"];
  if (node["ui:titleWidget"] !== undefined) result["ui:titleWidget"] = node["ui:titleWidget"];
  if (node["ui:oneOfWidget"] !== undefined) result["ui:oneOfWidget"] = node["ui:oneOfWidget"];
  if (node["ui:typeWidget"] !== undefined) result["ui:typeWidget"] = node["ui:typeWidget"];
  if (node["ui:readonly"] !== undefined) result["ui:readonly"] = node["ui:readonly"];
  if (node["ui:placeholder"] !== undefined) result["ui:placeholder"] = node["ui:placeholder"];
  if (node["ui:classNames"] !== undefined) result["ui:classNames"] = node["ui:classNames"];
  if (isRecord(node["ui:options"])) result["ui:options"] = { ...node["ui:options"] };
  if (isRecord(node["ui:globalOptions"])) {
    result["ui:globalOptions"] = { ...node["ui:globalOptions"] };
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
  const mergedGlobal = mergeGlobalOptions(base["ui:globalOptions"], override["ui:globalOptions"]);
  const mergedClassNames = cn(base["ui:classNames"], override["ui:classNames"]);

  return {
    ...base,
    ...override,
    ...(mergedClassNames ? { "ui:classNames": mergedClassNames } : {}),
    ...(mergedOptions ? { "ui:options": mergedOptions } : {}),
    ...(mergedGlobal ? { "ui:globalOptions": mergedGlobal } : {}),
  };
}

/**
 * Resolve effective UI directives at a schema path, cascading root directives,
 * `ui:globalOptions`, and `"*"` wildcard branches down to the exact leaf path.
 */
export function resolveUiSchemaAtPath<TComponent = unknown>(
  uiSchema: EditorUiSchema<TComponent> | undefined,
  path: string[],
): EditorUiSchemaNode<TComponent> {
  if (!uiSchema || !isRecord(uiSchema)) {
    return {};
  }

  const rootDirectives = extractNodeDirectives(uiSchema);
  let inheritedGlobal = rootDirectives["ui:globalOptions"]
    ? { ...rootDirectives["ui:globalOptions"] }
    : undefined;

  if (path.length === 0) {
    const effectiveOptions =
      inheritedGlobal || rootDirectives["ui:options"]
        ? { ...(inheritedGlobal ?? {}), ...(rootDirectives["ui:options"] ?? {}) }
        : undefined;
    return {
      ...rootDirectives,
      ...(effectiveOptions ? { "ui:options": effectiveOptions } : {}),
      ...(inheritedGlobal ? { "ui:globalOptions": inheritedGlobal } : {}),
    };
  }

  // Root-level widget bindings and readonly act as defaults unless overridden along the path.
  const inheritedRootDefaults: EditorUiSchemaNode<TComponent> = {};
  if (rootDirectives["ui:keyWidget"] !== undefined) {
    inheritedRootDefaults["ui:keyWidget"] = rootDirectives["ui:keyWidget"];
  }
  if (rootDirectives["ui:titleWidget"] !== undefined) {
    inheritedRootDefaults["ui:titleWidget"] = rootDirectives["ui:titleWidget"];
  }
  if (rootDirectives["ui:oneOfWidget"] !== undefined) {
    inheritedRootDefaults["ui:oneOfWidget"] = rootDirectives["ui:oneOfWidget"];
  }
  if (rootDirectives["ui:typeWidget"] !== undefined) {
    inheritedRootDefaults["ui:typeWidget"] = rootDirectives["ui:typeWidget"];
  }
  if (rootDirectives["ui:readonly"] !== undefined) {
    inheritedRootDefaults["ui:readonly"] = rootDirectives["ui:readonly"];
  }

  let candidates: Array<EditorUiSchema<TComponent>> = [uiSchema];

  for (const segment of path) {
    const nextCandidates: Array<EditorUiSchema<TComponent>> = [];
    for (const current of candidates) {
      if (isRecord(current["ui:globalOptions"])) {
        inheritedGlobal = mergeGlobalOptions(inheritedGlobal, current["ui:globalOptions"]);
      }
      const wildcardBranch = current["*"];
      if (isRecord(wildcardBranch)) {
        nextCandidates.push(wildcardBranch as EditorUiSchema<TComponent>);
      }
      if (!UI_DIRECTIVE_KEYS.has(segment)) {
        const exactBranch = current[segment];
        if (isRecord(exactBranch)) {
          nextCandidates.push(exactBranch as EditorUiSchema<TComponent>);
        }
      }
    }
    candidates = nextCandidates;
    if (candidates.length === 0) break;
  }

  let resolved: EditorUiSchemaNode<TComponent> = { ...inheritedRootDefaults };
  for (const candidate of candidates) {
    const directives = extractNodeDirectives(candidate);
    if (directives["ui:globalOptions"]) {
      inheritedGlobal = mergeGlobalOptions(inheritedGlobal, directives["ui:globalOptions"]);
    }
    resolved = mergeNodeDirectives(resolved, directives);
  }

  const effectiveOptions =
    inheritedGlobal || resolved["ui:options"]
      ? { ...(inheritedGlobal ?? {}), ...(resolved["ui:options"] ?? {}) }
      : undefined;

  return {
    ...resolved,
    ...(effectiveOptions ? { "ui:options": effectiveOptions } : {}),
    ...(inheritedGlobal ? { "ui:globalOptions": inheritedGlobal } : {}),
  };
}

/**
 * Resolve a widget reference from `uiSchema` (named registry key or direct component),
 * optionally falling back to a default slot inside `registry.widgets`.
 */
export function resolveWidgetRef<TComponent = unknown>(
  widgetRef: string | TComponent | undefined,
  registry: EditorRegistry<TComponent> | undefined,
  defaultSlotName?: string,
): TComponent | undefined {
  if (typeof widgetRef === "string") {
    return registry?.widgets?.[widgetRef];
  }
  if (widgetRef !== undefined) {
    return widgetRef;
  }
  return defaultSlotName ? registry?.widgets?.[defaultSlotName] : undefined;
}

/** Merge defined entries only (skips `undefined` so later empty shorthand slots don't wipe earlier widgets). */
function assignDefined<T>(
  target: Record<string, T | undefined>,
  source: Record<string, T | undefined> | undefined,
): void {
  if (!source) return;
  for (const [key, value] of Object.entries(source)) {
    if (value !== undefined) {
      target[key] = value;
    }
  }
}

/** Merge multiple RJSF-style editor registries (later registries take precedence). */
export function mergeEditorRegistries<TComponent = unknown>(
  ...registries: Array<EditorRegistry<TComponent> | undefined>
): EditorRegistry<TComponent> {
  const widgets: Record<string, TComponent | undefined> = {};
  const templates: Record<string, TComponent | undefined> = {};
  const fields: Record<string, TComponent | undefined> = {};

  for (const reg of registries) {
    if (!reg) continue;
    assignDefined(widgets, reg.widgets);
    assignDefined(templates, reg.templates);
    assignDefined(fields, reg.fields);
  }

  return { widgets, templates, fields };
}

/** Merge multiple theme presets (tokens, classes, and registries) left-to-right. */
export function mergeThemePresets<TComponent = unknown>(
  ...presets: Array<EditorThemePreset<TComponent> | undefined>
): EditorThemePreset<TComponent> {
  const tokens: Record<string, string> = {};
  const classes: EditorThemeClasses = {};
  const registries: Array<EditorRegistry<TComponent> | undefined> = [];
  let name: string | undefined;

  for (const preset of presets) {
    if (!preset) continue;
    if (preset.name) name = preset.name;
    if (preset.tokens) Object.assign(tokens, preset.tokens);
    if (preset.classes) Object.assign(classes, preset.classes);
    if (preset.registry) registries.push(preset.registry);
  }

  return {
    ...(name ? { name } : {}),
    tokens,
    classes,
    registry: mergeEditorRegistries(...registries),
  };
}

/**
 * Decompile a nested `EditorUiSchema` tree into flat path-keyed entries suitable for
 * table/form inspection, persistence, or round-trip visual editing.
 */
export function decompileUiSchemaToEntries<TComponent = unknown>(
  uiSchema: EditorUiSchema<TComponent> | undefined,
): UiSchemaEntry<TComponent>[] {
  if (!uiSchema || !isRecord(uiSchema)) {
    return [];
  }

  const entries: UiSchemaEntry<TComponent>[] = [];

  const visit = (node: EditorUiSchema<TComponent>, currentPath: string[]) => {
    const directives = extractNodeDirectives(node);
    if (Object.keys(directives).length > 0) {
      entries.push({ path: currentPath, directives });
    }

    for (const [key, value] of Object.entries(node)) {
      if (UI_DIRECTIVE_KEYS.has(key)) continue;
      if (isRecord(value)) {
        visit(value as EditorUiSchema<TComponent>, [...currentPath, key]);
      }
    }
  };

  visit(uiSchema, []);
  return entries;
}

/**
 * Compile flat `UiSchemaEntry[]` back into a nested `EditorUiSchema` tree.
 */
export function compileEntriesToUiSchema<TComponent = unknown>(
  entries: UiSchemaEntry<TComponent>[],
): EditorUiSchema<TComponent> {
  const root: Record<string, unknown> = {};

  for (const entry of entries) {
    let cursor: Record<string, unknown> = root;
    for (const segment of entry.path) {
      if (!isRecord(cursor[segment])) {
        cursor[segment] = {};
      }
      cursor = cursor[segment] as Record<string, unknown>;
    }
    const cleanDirectives = extractNodeDirectives(entry.directives as EditorUiSchema<TComponent>);
    Object.assign(cursor, cleanDirectives);
  }

  return root as EditorUiSchema<TComponent>;
}
