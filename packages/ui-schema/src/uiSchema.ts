import { cn } from "@jse/core";
import { mergeRendererEntries } from "./dispatch.ts";
import type {
  EditorRendererEntry,
  EditorThemeClasses,
  EditorThemePreset,
  EditorUiSchema,
  EditorUiSchemaNode,
  UiSchemaEntry,
} from "./types.ts";

const UI_DIRECTIVE_KEYS = new Set<string>([
  "ui:renderer",
  "ui:readonly",
  "ui:placeholder",
  "ui:classNames",
  "ui:options",
  "ui:globalOptions",
  "ui:hidePropertyMeta",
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

function extractNodeDirectives(node: EditorUiSchema | undefined): EditorUiSchemaNode {
  if (!node || !isRecord(node)) return {};
  const result: EditorUiSchemaNode = {};
  if (typeof node["ui:renderer"] === "string") result["ui:renderer"] = node["ui:renderer"];
  if (node["ui:readonly"] !== undefined) result["ui:readonly"] = Boolean(node["ui:readonly"]);
  if (node["ui:placeholder"] !== undefined) {
    result["ui:placeholder"] = String(node["ui:placeholder"]);
  }
  if (node["ui:classNames"] !== undefined) result["ui:classNames"] = String(node["ui:classNames"]);
  if (isRecord(node["ui:options"])) result["ui:options"] = { ...node["ui:options"] };
  if (isRecord(node["ui:globalOptions"])) {
    result["ui:globalOptions"] = { ...node["ui:globalOptions"] };
  }
  if (node["ui:hidePropertyMeta"] !== undefined) {
    result["ui:hidePropertyMeta"] = Boolean(node["ui:hidePropertyMeta"]);
  }
  return result;
}

function mergeNodeDirectives(
  base: EditorUiSchemaNode,
  override: EditorUiSchemaNode,
): EditorUiSchemaNode {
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
export function resolveUiSchemaAtPath(
  uiSchema: EditorUiSchema | undefined,
  path: string[],
): EditorUiSchemaNode {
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

  const inheritedRootDefaults: EditorUiSchemaNode = {};
  if (rootDirectives["ui:renderer"] !== undefined) {
    inheritedRootDefaults["ui:renderer"] = rootDirectives["ui:renderer"];
  }
  if (rootDirectives["ui:readonly"] !== undefined) {
    inheritedRootDefaults["ui:readonly"] = rootDirectives["ui:readonly"];
  }
  if (rootDirectives["ui:hidePropertyMeta"] !== undefined) {
    inheritedRootDefaults["ui:hidePropertyMeta"] = rootDirectives["ui:hidePropertyMeta"];
  }

  let candidates: EditorUiSchema[] = [uiSchema];

  for (const segment of path) {
    const nextCandidates: EditorUiSchema[] = [];
    for (const current of candidates) {
      if (isRecord(current["ui:globalOptions"])) {
        inheritedGlobal = mergeGlobalOptions(inheritedGlobal, current["ui:globalOptions"]);
      }
      const wildcardBranch = current["*"];
      if (isRecord(wildcardBranch)) {
        nextCandidates.push(wildcardBranch as EditorUiSchema);
      }
      if (!UI_DIRECTIVE_KEYS.has(segment)) {
        const exactBranch = current[segment];
        if (isRecord(exactBranch)) {
          nextCandidates.push(exactBranch as EditorUiSchema);
        }
      }
    }
    candidates = nextCandidates;
    if (candidates.length === 0) break;
  }

  let resolved: EditorUiSchemaNode = { ...inheritedRootDefaults };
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

/** Merge theme presets (tokens, classes, renderers) left-to-right. */
export function mergeThemePresets<TComponent = unknown>(
  ...presets: Array<EditorThemePreset<TComponent> | undefined>
): EditorThemePreset<TComponent> {
  const tokens: Record<string, string> = {};
  const classes: EditorThemeClasses = {};
  const rendererLists: Array<EditorRendererEntry<TComponent>[] | undefined> = [];
  let name: string | undefined;

  for (const preset of presets) {
    if (!preset) continue;
    if (preset.name) name = preset.name;
    if (preset.tokens) Object.assign(tokens, preset.tokens);
    if (preset.classes) Object.assign(classes, preset.classes);
    if (preset.renderers) rendererLists.push(preset.renderers);
  }

  return {
    ...(name ? { name } : {}),
    tokens,
    classes,
    renderers: mergeRendererEntries(...rendererLists),
  };
}

export function decompileUiSchemaToEntries(uiSchema: EditorUiSchema | undefined): UiSchemaEntry[] {
  if (!uiSchema || !isRecord(uiSchema)) {
    return [];
  }

  const entries: UiSchemaEntry[] = [];

  const visit = (node: EditorUiSchema, currentPath: string[]) => {
    const directives = extractNodeDirectives(node);
    if (Object.keys(directives).length > 0) {
      entries.push({ path: currentPath, directives });
    }

    for (const [key, value] of Object.entries(node)) {
      if (UI_DIRECTIVE_KEYS.has(key)) continue;
      if (isRecord(value)) {
        visit(value as EditorUiSchema, [...currentPath, key]);
      }
    }
  };

  visit(uiSchema, []);
  return entries;
}

export function compileEntriesToUiSchema(entries: UiSchemaEntry[]): EditorUiSchema {
  const root: Record<string, unknown> = {};

  for (const entry of entries) {
    let cursor: Record<string, unknown> = root;
    for (const segment of entry.path) {
      if (!isRecord(cursor[segment])) {
        cursor[segment] = {};
      }
      cursor = cursor[segment] as Record<string, unknown>;
    }
    Object.assign(cursor, extractNodeDirectives(entry.directives as EditorUiSchema));
  }

  return root as EditorUiSchema;
}
