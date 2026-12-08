import {
  createAjvValidator,
  type ObjectJSONSchema,
  type SchemaValidator,
  type ValidationResult,
} from "@jse/core";
import { cloneJson } from "./cloneJson.ts";
import { resolveComponentPropsSchema } from "./decompiler.ts";
import { dispatchRenderer } from "./dispatch.ts";
import type {
  EditorRenderContext,
  EditorRendererEntry,
  EditorSlot,
  EditorUiSchema,
  PropsSchemaExtractor,
  RendererManifestItem,
  UiSchemaValidationIssue,
} from "./types.ts";
import { decompileUiSchemaToEntries } from "./uiSchema.ts";

export interface RendererRegistry<TComponent = unknown> {
  /** Replace the full ordered entry list. */
  setEntries(entries: readonly EditorRendererEntry<TComponent>[]): void;
  /** Append entries (later entries win on equal rank / duplicate names for get). */
  register(...entries: EditorRendererEntry<TComponent>[]): void;
  list(): EditorRendererEntry<TComponent>[];
  listBySlot(slot: EditorSlot): EditorRendererEntry<TComponent>[];
  get(name: string): EditorRendererEntry<TComponent> | undefined;
  updatePropsSchema(name: string, propsSchema: ObjectJSONSchema): boolean;
  dispatch(ctx: EditorRenderContext): EditorRendererEntry<TComponent> | undefined;
  /** Flat JSON-safe manifest (no component references). */
  decompileToManifest(): RendererManifestItem[];
  validateOptions(
    name: string,
    options: Record<string, unknown> | undefined,
    validator?: SchemaValidator,
  ): ValidationResult;
  validateUiSchema(
    uiSchema: EditorUiSchema,
    validator?: SchemaValidator,
  ): UiSchemaValidationIssue[];
}

export function defineRendererEntry<TComponent = unknown>(
  entry: EditorRendererEntry<TComponent>,
): EditorRendererEntry<TComponent> {
  return entry;
}

export interface CreateRendererRegistryOptions<TComponent = unknown> {
  initial?: EditorRendererEntry<TComponent>[];
  extractor?: PropsSchemaExtractor<TComponent>;
}

/**
 * Mutable registry over an ordered renderer list.
 * Selection is always via {@link dispatchRenderer} (tester + rank / ui:renderer).
 */
export function createRendererRegistry<TComponent = unknown>(
  options: CreateRendererRegistryOptions<TComponent> = {},
): RendererRegistry<TComponent> {
  let entries: EditorRendererEntry<TComponent>[] = [...(options.initial ?? [])];
  const extractor = options.extractor;

  const getEffectivePropsSchema = (entry: EditorRendererEntry<TComponent>): ObjectJSONSchema =>
    resolveComponentPropsSchema(
      {
        name: entry.name,
        propsSchema: entry.propsSchema,
        component: entry.renderer,
      },
      extractor,
    ).schema;

  return {
    setEntries(next) {
      entries = [...next];
    },

    register(...next) {
      entries.push(...next);
    },

    list() {
      return [...entries];
    },

    listBySlot(slot) {
      // Approximate: entries whose tester accepts a minimal context for that slot.
      return entries.filter((entry) => {
        const rank = entry.tester({
          slot,
          path: [],
          schema: { type: "object" },
        });
        return rank >= 0;
      });
    },

    get(name) {
      for (let index = entries.length - 1; index >= 0; index -= 1) {
        const entry = entries[index];
        if (entry?.name === name) return entry;
      }
      return undefined;
    },

    updatePropsSchema(name, propsSchema) {
      const index = entries.findIndex((entry) => entry.name === name);
      if (index < 0) return false;
      const current = entries[index];
      if (!current) return false;
      entries[index] = {
        ...current,
        propsSchema: cloneJson(propsSchema),
      };
      return true;
    },

    dispatch(ctx) {
      return dispatchRenderer(entries, ctx);
    },

    decompileToManifest() {
      return entries.map((entry) => ({
        name: entry.name,
        title: entry.title,
        description: entry.description,
        propsSchema: getEffectivePropsSchema(entry),
        ...(entry.defaultOptions
          ? { defaultOptions: cloneJson(entry.defaultOptions) }
          : {}),
      }));
    },

    validateOptions(name, options, validator) {
      const entry = this.get(name);
      if (!entry) {
        return { valid: false, errors: [{ path: "/", message: `Unknown renderer: ${name}` }] };
      }
      const active = validator ?? createAjvValidator();
      return active.validate(JSON.stringify(options ?? {}), getEffectivePropsSchema(entry));
    },

    validateUiSchema(uiSchema, validator) {
      const issues: UiSchemaValidationIssue[] = [];
      for (const { path, directives } of decompileUiSchemaToEntries(uiSchema)) {
        const rendererName = directives["ui:renderer"];
        if (typeof rendererName !== "string" || !rendererName) continue;
        const entry = this.get(rendererName);
        if (!entry) {
          issues.push({
            path,
            widgetName: rendererName,
            result: {
              valid: false,
              errors: [{ path: "/", message: `Unknown renderer: ${rendererName}` }],
            },
          });
          continue;
        }
        if (!entry.propsSchema && !extractor) continue;
        const result = this.validateOptions(rendererName, directives["ui:options"], validator);
        if (!result.valid) {
          issues.push({ path, widgetName: rendererName, result });
        }
      }
      return issues;
    },
  };
}

