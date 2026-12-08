import type { EditorFieldType, JSONSchema } from "@jse/core";
import { isObjectSchema } from "@jse/core";
import type { EditorRenderContext, EditorSlot, RankedTester } from "./types.ts";

/** Tester result meaning "this renderer cannot handle the context". */
export const NOT_APPLICABLE = -1;

export type ContextPredicate = (ctx: EditorRenderContext) => boolean;

/** Compose predicates into a ranked tester (JSON Forms `rankWith` style). */
export function rankWith(rank: number, ...predicates: ContextPredicate[]): RankedTester {
  return (ctx) => {
    for (const predicate of predicates) {
      if (!predicate(ctx)) return NOT_APPLICABLE;
    }
    return rank;
  };
}

export function and(...predicates: ContextPredicate[]): ContextPredicate {
  return (ctx) => predicates.every((predicate) => predicate(ctx));
}

export function or(...predicates: ContextPredicate[]): ContextPredicate {
  return (ctx) => predicates.some((predicate) => predicate(ctx));
}

export function not(predicate: ContextPredicate): ContextPredicate {
  return (ctx) => !predicate(ctx);
}

export function isSlot(slot: EditorSlot): ContextPredicate {
  return (ctx) => ctx.slot === slot;
}

export function fieldTypeIs(type: EditorFieldType): ContextPredicate {
  return (ctx) => ctx.fieldType === type;
}

export function schemaTypeIs(type: string): ContextPredicate {
  return (ctx) => {
    if (!isObjectSchema(ctx.schema)) return false;
    const raw = ctx.schema.type;
    if (Array.isArray(raw)) return raw[0] === type;
    return raw === type;
  };
}

export function schemaHasRef(): ContextPredicate {
  return (ctx) => isObjectSchema(ctx.schema) && typeof ctx.schema.$ref === "string";
}

/** Match `ui:options[key]`, or merely require the key when `value` is omitted. */
export function optionIs(key: string, value?: unknown): ContextPredicate {
  return (ctx) => {
    const options = ctx.uiNode?.["ui:options"];
    if (!options || typeof options !== "object") return false;
    if (!(key in options)) return false;
    if (value === undefined) return true;
    return options[key] === value;
  };
}

export function uiRendererIs(name: string): ContextPredicate {
  return (ctx) => ctx.uiNode?.["ui:renderer"] === name;
}

export function pathEndsWith(...segments: string[]): ContextPredicate {
  return (ctx) => {
    if (ctx.path.length < segments.length) return false;
    const tail = ctx.path.slice(ctx.path.length - segments.length);
    return segments.every((segment, index) => tail[index] === segment);
  };
}

export function always(): ContextPredicate {
  return () => true;
}

/** Convenience for tests / diagnostics. */
export function describeSchemaType(schema: JSONSchema): string | undefined {
  if (!isObjectSchema(schema)) return undefined;
  const raw = schema.type;
  if (Array.isArray(raw)) return raw[0];
  return typeof raw === "string" ? raw : undefined;
}
