import type { EditorUiSchema, EditorUiSchemaNode, UiSchemaEntry } from "./types.ts";
import {
  compileEntriesToUiSchema,
  decompileUiSchemaToEntries,
  resolveUiSchemaAtPath,
} from "./uiSchema.ts";

export type UiSchemaListener = (uiSchema: EditorUiSchema) => void;

export interface UiSchemaStore {
  getSnapshot(): EditorUiSchema;
  subscribe(listener: UiSchemaListener): () => void;
  getAtPath(path: string[]): EditorUiSchemaNode;
  getEntries(): UiSchemaEntry[];
  replaceUiSchema(next: EditorUiSchema): void;
  setAtPath(path: string[], directives: EditorUiSchemaNode): void;
  patchAtPath(path: string[], partial: Partial<EditorUiSchemaNode>): void;
  setOptionsAtPath(path: string[], options: Record<string, unknown> | undefined): void;
  removeAtPath(path: string[]): void;
}

function samePath(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((seg, i) => seg === b[i]);
}

function cloneUiSchema(uiSchema: EditorUiSchema): EditorUiSchema {
  return compileEntriesToUiSchema(decompileUiSchemaToEntries(uiSchema));
}

/**
 * Framework-agnostic observable store for UI Definitions (`EditorUiSchema`).
 * Completely independent from `@jse/core`'s `SchemaStore`, linked to data schema only by path.
 */
export function createUiSchemaStore(initialUiSchema: EditorUiSchema = {}): UiSchemaStore {
  let state: EditorUiSchema = cloneUiSchema(initialUiSchema);
  const listeners = new Set<UiSchemaListener>();

  const emit = () => {
    for (const listener of listeners) listener(state);
  };

  return {
    getSnapshot() {
      return state;
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    getAtPath(path) {
      return resolveUiSchemaAtPath(state, path);
    },

    getEntries() {
      return decompileUiSchemaToEntries(state);
    },

    replaceUiSchema(next) {
      state = cloneUiSchema(next);
      emit();
    },

    setAtPath(path, directives) {
      const entries = decompileUiSchemaToEntries(state).filter(
        (entry) => !samePath(entry.path, path),
      );
      if (Object.keys(directives).length > 0) {
        entries.push({ path, directives });
      }
      state = compileEntriesToUiSchema(entries);
      emit();
    },

    patchAtPath(path, partial) {
      const current = resolveUiSchemaAtPath(state, path);
      this.setAtPath(path, { ...current, ...partial });
    },

    setOptionsAtPath(path, options) {
      const current = resolveUiSchemaAtPath(state, path);
      if (options === undefined) {
        const { "ui:options": _removed, ...rest } = current;
        this.setAtPath(path, rest);
        return;
      }
      this.setAtPath(path, { ...current, "ui:options": options });
    },

    removeAtPath(path) {
      const entries = decompileUiSchemaToEntries(state).filter(
        (entry) => !samePath(entry.path, path),
      );
      state = compileEntriesToUiSchema(entries);
      emit();
    },
  };
}
