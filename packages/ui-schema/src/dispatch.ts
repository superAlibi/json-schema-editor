import { NOT_APPLICABLE } from "./testers.ts";
import type { EditorRenderContext, EditorRendererEntry } from "./types.ts";

/** Merge renderer lists left-to-right (later entries appended). */
export function mergeRendererEntries<TComponent = unknown>(
  ...lists: Array<readonly EditorRendererEntry<TComponent>[] | undefined>
): EditorRendererEntry<TComponent>[] {
  const merged: EditorRendererEntry<TComponent>[] = [];
  for (const list of lists) {
    if (!list) continue;
    merged.push(...list);
  }
  return merged;
}

/**
 * Select the best renderer for a context (JSON Forms dispatch semantics).
 * - Forced `ui:renderer` name wins when present.
 * - Otherwise highest tester rank (>= 0) wins; ties → later entry.
 */
export function dispatchRenderer<TComponent = unknown>(
  entries: readonly EditorRendererEntry<TComponent>[],
  ctx: EditorRenderContext,
): EditorRendererEntry<TComponent> | undefined {
  const forced = ctx.uiNode?.["ui:renderer"];
  if (typeof forced === "string" && forced.length > 0) {
    for (let index = entries.length - 1; index >= 0; index -= 1) {
      const entry = entries[index];
      if (entry?.name === forced) return entry;
    }
    return undefined;
  }

  let best: EditorRendererEntry<TComponent> | undefined;
  let bestRank = NOT_APPLICABLE;

  for (const entry of entries) {
    const rank = entry.tester(ctx);
    if (rank < 0) continue;
    if (rank >= bestRank) {
      bestRank = rank;
      best = entry;
    }
  }

  return best;
}
