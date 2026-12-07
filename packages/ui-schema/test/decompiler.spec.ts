import { describe, expect, it } from "vitest";
import {
  docgenPropsToJsonSchema,
  mergePropsSchemas,
  type PropsSchemaExtractor,
  resolveComponentPropsSchema,
} from "../src/index.js";

describe("PropsSchema decompiler, degradation rules, and explicit-wins merge", () => {
  it("maps standard docgen props to JSON Schema and degrades functions/slots/generics/unions safely", () => {
    const { schema, diagnostics } = docgenPropsToJsonSchema(
      [
        {
          name: "prefix",
          kind: "string",
          description: "Prefix applied to selected dictionary keys",
          defaultValue: "fld_",
        },
        {
          name: "maxCount",
          kind: "integer",
          required: true,
        },
        {
          name: "mode",
          kind: "oneOf",
          oneOfValues: ["compact", "full", "inline"],
          required: true,
        },
        {
          name: "tags",
          kind: "array",
          items: { kind: "string" },
        },
        {
          name: "onSelect",
          kind: "function",
          rawType: "(key: string) => void",
        },
        {
          name: "headerSlot",
          kind: "slot",
          rawType: "VNode",
        },
        {
          name: "genericMapper",
          kind: "unknown",
          rawType: "Record<K, Promise<T>>",
        },
        {
          name: "threshold",
          kind: "union",
          rawType: "string | number",
          unionMembers: [{ kind: "string" }, { kind: "number" }],
        },
      ],
      { title: "SampleWidgetProps" },
    );

    expect(schema.title).toBe("SampleWidgetProps");
    expect(schema.required).toEqual(["maxCount", "mode"]);
    expect(schema.properties?.prefix).toEqual({
      type: "string",
      description: "Prefix applied to selected dictionary keys",
      default: "fld_",
    });
    expect(schema.properties?.mode).toEqual({
      type: "string",
      oneOf: [
        { const: "compact", title: "compact" },
        { const: "full", title: "full" },
        { const: "inline", title: "inline" },
      ],
    });
    expect(schema.properties?.tags).toEqual({
      type: "array",
      items: { type: "string" },
    });
    // Functions and slots are omitted from JSON options schema
    expect(schema.properties?.onSelect).toBeUndefined();
    expect(schema.properties?.headerSlot).toBeUndefined();
    // Mixed unions emit oneOf
    expect(schema.properties?.threshold).toEqual({
      oneOf: [{ type: "string" }, { type: "number" }],
    });
    // Diagnostics clearly record every skipped/degraded prop
    expect(diagnostics.map((d) => `${d.propName}:${d.code}`)).toEqual([
      "onSelect:skipped-function",
      "headerSlot:skipped-slot",
      "genericMapper:generic-erased",
      "threshold:union-degraded",
    ]);
  });

  it("ensures explicit propsSchema always takes precedence over extracted metadata", () => {
    const extracted = {
      type: "object" as const,
      properties: {
        prefix: { type: "string" as const, description: "Auto-extracted" },
        catalogGroup: { type: "string" as const },
        autoOnlyFlag: { type: "boolean" as const },
      },
    };
    const explicit = {
      type: "object" as const,
      properties: {
        prefix: { type: "string" as const, minLength: 2, pattern: "^[a-z_]+$" },
        catalogGroup: {
          type: "string" as const,
          oneOf: [
            { const: "user", title: "user" },
            { const: "geo", title: "geo" },
          ],
        },
      },
      required: ["catalogGroup"],
    };

    const merged = mergePropsSchemas(extracted, explicit);
    expect(merged.properties?.prefix).toEqual({
      type: "string",
      description: "Auto-extracted",
      minLength: 2,
      pattern: "^[a-z_]+$",
    });
    expect(merged.properties?.catalogGroup).toEqual({
      type: "string",
      oneOf: [
        { const: "user", title: "user" },
        { const: "geo", title: "geo" },
      ],
    });
    expect(merged.properties?.autoOnlyFlag).toEqual({ type: "boolean" });
    expect(merged.required).toEqual(["catalogGroup"]);
  });

  it("resolves component propsSchema through an injected PropsSchemaExtractor adapter", () => {
    const mockExtractor: PropsSchemaExtractor<{ id: string }> = {
      framework: "mock-docgen",
      extractPropsSchema: () =>
        docgenPropsToJsonSchema([
          { name: "placeholder", kind: "string" },
          { name: "allowCustom", kind: "boolean", defaultValue: true },
        ]),
    };

    const resolved = resolveComponentPropsSchema(
      {
        name: "demo",
        kind: "widget",
        component: { id: "demo" },
        propsSchema: {
          type: "object",
          properties: {
            placeholder: { type: "string", minLength: 3 },
          },
        },
      },
      mockExtractor,
    );

    expect(resolved.schema.properties?.placeholder).toEqual({ type: "string", minLength: 3 });
    expect(resolved.schema.properties?.allowCustom).toEqual({ type: "boolean", default: true });
  });
});
