import { describe, expect, it, vi } from "vitest";
import { createSchemaStore, type JSONSchema, type ObjectJSONSchema } from "../src/index.ts";

describe("createSchemaStore", () => {
  const initialSchema: JSONSchema = {
    type: "object",
    properties: {
      person: {
        type: "object",
        properties: {
          firstName: { type: "string" },
          lastName: { type: "string" },
        },
        required: ["firstName"],
      },
      age: { type: "integer" },
    },
    required: ["person"],
  };

  it("initializes with a deep clone of the schema", () => {
    const store = createSchemaStore(initialSchema);
    expect(store.getSnapshot()).toEqual(initialSchema);
    expect(store.getSnapshot()).not.toBe(initialSchema);
  });

  it("supports subscribe and unsubscribe", () => {
    const store = createSchemaStore(initialSchema);
    const listener = vi.fn();
    const unsub = store.subscribe(listener);

    store.updateProperty([], "email", { type: "string", format: "email" });
    expect(listener).toHaveBeenCalledTimes(1);

    unsub();
    store.updateProperty([], "phone", { type: "string" });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("adds properties including enum (labeled oneOf) and integer types and prevents duplicate keys", () => {
    const store = createSchemaStore(initialSchema);

    expect(
      store.addProperty([], {
        name: "status",
        type: "enum",
        description: "Order status",
        required: true,
        oneOfOptions: [
          { const: "open", title: "Open" },
          { const: "closed", title: "Closed" },
        ],
      }),
    ).toBe(true);

    const snapshot = store.getSnapshot() as ObjectJSONSchema;
    expect(snapshot.properties?.status).toEqual({
      type: "string",
      description: "Order status",
      oneOf: [
        { const: "open", title: "Open" },
        { const: "closed", title: "Closed" },
      ],
    });
    expect(snapshot.required).toContain("status");

    // Duplicate key rejected
    expect(store.addProperty([], { name: "status", type: "string" })).toBe(false);
    // Empty key rejected
    expect(store.addProperty([], { name: "   ", type: "string" })).toBe(false);
  });

  it("renames properties preserving order and blocks key collisions", () => {
    const store = createSchemaStore(initialSchema);

    expect(store.renameProperty([], "age", "userAge")).toBe(true);
    let updated = store.getSnapshot() as ObjectJSONSchema;
    expect(Object.keys(updated.properties ?? {})).toEqual(["person", "userAge"]);

    // Collision with existing key must be rejected without silent overwrite
    expect(store.renameProperty([], "userAge", "person")).toBe(false);
    updated = store.getSnapshot() as ObjectJSONSchema;
    expect(updated.properties?.userAge).toEqual({ type: "integer" });
    expect((updated.properties?.person as ObjectJSONSchema).type).toBe("object");
  });

  it("deletes properties and updates required array", () => {
    const store = createSchemaStore(initialSchema);
    store.deleteProperty([], "person");
    const updated = store.getSnapshot() as ObjectJSONSchema;
    expect(updated.properties?.person).toBeUndefined();
    expect(updated.required).toEqual([]);
  });

  it("updates nested properties and required status", () => {
    const store = createSchemaStore(initialSchema);
    store.updateProperty(["person"], "firstName", { type: "string", minLength: 2 });
    store.setPropertyRequired(["person"], "lastName", true);

    const person = store.getAtPath(["person"]) as ObjectJSONSchema;
    expect(person.properties?.firstName).toEqual({ type: "string", minLength: 2 });
    expect(person.required).toEqual(["firstName", "lastName"]);
  });

  it("re-entrance guard prevents recursive subscriber mutations", () => {
    let calls = 0;
    const store = createSchemaStore(initialSchema, () => {
      calls++;
      if (calls < 5) {
        store.updateProperty([], "loop", { type: "string" });
      }
    });

    store.updateProperty([], "trigger", { type: "boolean" });
    expect(calls).toBe(1);
  });

  it("enforces MAX_COMMITS_PER_BATCH while atomic batch update succeeds", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const listener = vi.fn();
    const store = createSchemaStore({ type: "object", properties: {} }, listener);

    // Single atomic update with 30 oneOf options uses only 1 commit
    const manyOptions = Array.from({ length: 30 }, (_, i) => ({
      const: `item_${i + 1}`,
      title: `Item ${i + 1}`,
    }));
    store.updateProperty([], "bigOneOf", { type: "string", oneOf: manyOptions });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(
      ((store.getSnapshot() as ObjectJSONSchema).properties?.bigOneOf as ObjectJSONSchema).oneOf,
    ).toHaveLength(30);

    // Loop exceeding 10 commits in one macrotask gets dropped
    for (let i = 0; i < 15; i++) {
      store.updateProperty([], `k${i}`, { type: "string" });
    }
    expect(listener).toHaveBeenCalledTimes(10);
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });
});
