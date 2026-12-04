import type { EditorUiSchema, EditorUiSchemaNode, UiSchemaEntry } from "./types.js";
import {
  compileEntriesToUiSchema,
  decompileUiSchemaToEntries,
  resolveUiSchemaAtPath,
} from "./uiSchema.js";

export type UiSchemaListener<TComponent = unknown> = (uiSchema: EditorUiSchema<TComponent>) => void;

export interface UiSchemaStore<TComponent = unknown> {
  getSnapshot(): EditorUiSchema<TComponent>;
  subscribe(listener: UiSchemaListener<TComponent>): () => void;
  getAtPath(path: string[]): EditorUiSchemaNode<TComponent>;
  getEntries(): UiSchemaEntry<TComponent>[];
  replaceUiSchema(next: EditorUiSchema<TComponent>): void;
  setAtPath(path: string[], directives: EditorUiSchemaNode<TComponent>): void;
  patchAtPath(path: string[], partial: Partial<EditorUiSchemaNode<TComponent>>): void;
  setOptionsAtPath(path: string[], options: Record<string, unknown> | undefined): void;
  removeAtPath(path: string[]): void;
}

function samePath(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((seg, i) => seg === b[i]);
}

function cloneUiSchema<TComponent>(
  uiSchema: EditorUiSchema<TComponent>,
): EditorUiSchema<TComponent> {
  return compileEntriesToUiSchema(decompileUiSchemaToEntries(uiSchema));
}

/**
 * Framework-agnostic observable store for UI Definitions (`EditorUiSchema`).
 * Completely independent from `@jse/core`'s `SchemaStore`, linked to data schema only by path.
 */
export function createUiSchemaStore<TComponent = unknown>(
  initialUiSchema: EditorUiSchema<TComponent> = {},
): UiSchemaStore<TComponent> {
  let state: EditorUiSchema<TComponent> = cloneUiSchema(initialUiSchema);
  const listeners = new Set<UiSchemaListener<TComponent>>();

  const notify = () => {
    for (const listener of listeners) {
      listener(state);
    }
  };

  const updateEntries = (
    mutator: (entries: UiSchemaEntry<TComponent>[]) => UiSchemaEntry<TComponent>[],
  ) => {
    const nextEntries = mutator(decompileUiSchemaToEntries(state));
    state = compileEntriesToUiSchema(nextEntries);
    notify();
  };

  return {
    getSnapshot: () => state,

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    getAtPath(path) {
      return resolveUiSchemaAtPath(state, path);
    },

    getEntries() {
      return decompileUiSchemaToEntries(state);
    },

    replaceUiSchema(next) {
      state = cloneUiSchema(next);
      notify();
    },

    setAtPath(path, directives) {
      updateEntries((entries) => {
        const filtered = entries.filter((entry) => !samePath(entry.path, path));
        if (Object.keys(directives).length > 0) {
          filtered.push({ path: [...path], directives: { ...directives } });
        }
        return filtered;
      });
    },

    patchAtPath(path, partial) {
      updateEntries((entries) => {
        const existingIndex = entries.findIndex((entry) => samePath(entry.path, path));
        const existing = existingIndex >= 0 ? entries[existingIndex].directives : {};
        const merged: EditorUiSchemaNode<TComponent> = { ...existing };

        for (const [key, value] of Object.entries(partial)) {
          if (value === undefined) {
            delete (merged as Record<string, unknown>)[key];
          } else {
            (merged as Record<string, unknown>)[key] = value;
          }
        }

        const next = entries.filter((_, idx) => idx !== existingIndex);
        if (Object.keys(merged).length > 0) {
          next.push({ path: [...path], directives: merged });
        }
        return next;
      });
    },

    setOptionsAtPath(path, options) {
      this.patchAtPath(path, {
        "ui:options": options && Object.keys(options).length > 0 ? { ...options } : undefined,
      });
    },

    removeAtPath(path) {
      updateEntries((entries) => entries.filter((entry) => !samePath(entry.path, path)));
    },
  };
}
