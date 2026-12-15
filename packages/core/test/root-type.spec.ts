import { describe, expect, it } from "vitest";
import {
  applyRootIdentity,
  applyRootType,
  createSchemaStore,
  getRootType,
  resolveRootTypeControl,
  retainRootIdentity,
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

  it("retainRootIdentity keeps current title/description when incoming omits them", () => {
    expect(
      retainRootIdentity(
        { type: "object", properties: {} },
        { type: "object", properties: {}, title: "User", description: "Doc" },
      ),
    ).toEqual({
      type: "object",
      properties: {},
      title: "User",
      description: "Doc",
    });

    expect(
      retainRootIdentity(
        { type: "object", properties: {}, title: "Incoming" },
        { type: "object", properties: {}, title: "Store", description: "Keep" },
      ),
    ).toEqual({
      type: "object",
      properties: {},
      title: "Incoming",
      description: "Keep",
    });
  });

  it("applyRootIdentity writes / clears controlled title and description", () => {
    expect(
      applyRootIdentity({ type: "object", properties: {} }, { title: " User ", description: "Doc" }),
    ).toEqual({
      type: "object",
      properties: {},
      title: "User",
      description: "Doc",
    });

    expect(
      applyRootIdentity(
        { type: "string", title: "Old", description: "Keep" },
        { title: "", description: undefined },
      ),
    ).toEqual({ type: "string", description: "Keep" });
  });

  it("resolveRootTypeControl derives when rootType is omitted", () => {
    const schema: ObjectJSONSchema = { type: "string" };
    expect(resolveRootTypeControl(schema, undefined)).toEqual({
      schema,
      rootType: "string",
      didConvert: false,
      didApplyIdentity: false,
    });
  });

  it("resolveRootTypeControl converts when controlled rootType disagrees", () => {
    const result = resolveRootTypeControl({ type: "object", properties: {} }, "boolean");
    expect(result.didConvert).toBe(true);
    expect(result.rootType).toBe("boolean");
    expect(result.schema).toEqual({ type: "boolean" });
    expect(result.didApplyIdentity).toBe(false);
  });

  it("resolveRootTypeControl is a no-op when rootType already matches", () => {
    const schema: ObjectJSONSchema = { type: "integer" };
    expect(resolveRootTypeControl(schema, "integer")).toEqual({
      schema,
      rootType: "integer",
      didConvert: false,
      didApplyIdentity: false,
    });
  });

  it("resolveRootTypeControl applies controlled title/description without converting type", () => {
    const result = resolveRootTypeControl(
      { type: "object", properties: {} },
      undefined,
      { title: "Profile", description: "User document" },
    );
    expect(result.didConvert).toBe(false);
    expect(result.didApplyIdentity).toBe(true);
    expect(result.rootType).toBe("object");
    expect(result.schema).toEqual({
      type: "object",
      properties: {},
      title: "Profile",
      description: "User document",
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
