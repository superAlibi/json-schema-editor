import { describe, expect, it } from "vitest";
import {
  applyRootType,
  createSchemaStore,
  getRootType,
  resolveRootTypeControl,
  type ObjectJSONSchema,
} from "../src/index.ts";

describe("root type helpers", () => {
  it("getRootType mirrors deriveEditorFieldType for object / array / combinator / ref", () => {
    expect(getRootType({ type: "object", properties: {} })).toBe("object");
    expect(getRootType({ type: "array", items: { type: "string" } })).toBe("array");
    expect(getRootType({ oneOf: [{ type: "string" }, { type: "number" }] })).toBe("oneOf");
    expect(getRootType({ $ref: "#/$defs/X" })).toBe("ref");
  });

  it("applyRootType converts object root to array (and preserves title + description)", () => {
    const next = applyRootType(
      {
        type: "object",
        title: "Order",
        properties: { a: { type: "string" } },
        description: "Root",
      },
      "array",
    );
    expect(next).toEqual({
      type: "array",
      items: { type: "string" },
      title: "Order",
      description: "Root",
    });
  });

  it("resolveRootTypeControl derives when rootType is omitted", () => {
    const schema: ObjectJSONSchema = { type: "string" };
    expect(resolveRootTypeControl(schema, undefined)).toEqual({
      schema,
      rootType: "string",
      didConvert: false,
    });
  });

  it("resolveRootTypeControl converts when controlled rootType disagrees", () => {
    const result = resolveRootTypeControl({ type: "object", properties: {} }, "boolean");
    expect(result.didConvert).toBe(true);
    expect(result.rootType).toBe("boolean");
    expect(result.schema).toEqual({ type: "boolean" });
  });

  it("resolveRootTypeControl is a no-op when rootType already matches", () => {
    const schema: ObjectJSONSchema = { type: "integer" };
    expect(resolveRootTypeControl(schema, "integer")).toEqual({
      schema,
      rootType: "integer",
      didConvert: false,
    });
  });
});

describe("SchemaStore.setRootType", () => {
  it("converts the root schema and notifies listeners", () => {
    const store = createSchemaStore({
      type: "object",
      properties: { name: { type: "string" } },
    });
    store.setRootType("array");
    expect(store.getSnapshot()).toEqual({
      type: "array",
      items: { type: "string" },
    });
  });

  it("no-ops when the derived root type already matches", () => {
    const store = createSchemaStore({ type: "string" });
    const before = store.getSnapshot();
    store.setRootType("string");
    expect(store.getSnapshot()).toBe(before);
  });
});
