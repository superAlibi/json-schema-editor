import type {
  EditorRenderContext,
  EditorRendererEntry,
  EditorSlot,
} from "./types.ts";
import { dispatchRenderer } from "./dispatch.ts";

export interface RendererRegistry<TComponent = unknown> {
  /** Replace the full ordered entry list. */
  setEntries(entries: readonly EditorRendererEntry<TComponent>[]): void;
  /** Append entries (later entries win on equal rank / duplicate names for get). */
  register(...entries: EditorRendererEntry<TComponent>[]): void;
  list(): EditorRendererEntry<TComponent>[];
  listBySlot(slot: EditorSlot): EditorRendererEntry<TComponent>[];
  get(name: string): EditorRendererEntry<TComponent> | undefined;
  dispatch(ctx: EditorRenderContext): EditorRendererEntry<TComponent> | undefined;
}

export function defineRendererEntry<TComponent = unknown>(
  entry: EditorRendererEntry<TComponent>,
): EditorRendererEntry<TComponent> {
  return entry;
}

export interface CreateRendererRegistryOptions<TComponent = unknown> {
  initial?: EditorRendererEntry<TComponent>[];
}

/**
 * Mutable registry over an ordered renderer list.
 * Selection is always via {@link dispatchRenderer} (tester + rank / ui:renderer).
 */
export function createRendererRegistry<TComponent = unknown>(
  options: CreateRendererRegistryOptions<TComponent> = {},
): RendererRegistry<TComponent> {
  let entries: EditorRendererEntry<TComponent>[] = [...(options.initial ?? [])];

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

    dispatch(ctx) {
      return dispatchRenderer(entries, ctx);
    },
  };
}
