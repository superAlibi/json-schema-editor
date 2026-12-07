import { describe, expect, it } from "vitest";
import { createSchemaFromJson, type ObjectJSONSchema } from "../src/index.ts";

describe("schemaInference", () => {
  it("infers primitive types, formats, objects, and arrays", () => {
    const schema = createSchemaFromJson({
      name: "Alice",
      email: "alice@example.com",
      age: 30,
      score: 98.5,
      active: true,
      tags: ["vue", "schema"],
    }) as ObjectJSONSchema;

    expect(schema.type).toBe("object");
    expect((schema.properties?.name as ObjectJSONSchema).type).toBe("string");
    expect((schema.properties?.email as ObjectJSONSchema).format).toBe("email");
    expect((schema.properties?.age as ObjectJSONSchema).type).toBe("integer");
    expect((schema.properties?.score as ObjectJSONSchema).type).toBe("number");
    expect((schema.properties?.active as ObjectJSONSchema).type).toBe("boolean");
    expect((schema.properties?.tags as ObjectJSONSchema).type).toBe("array");
  });

  it("detects oneOf choices in larger arrays of objects", () => {
    const schema = createSchemaFromJson({
      events: Array.from({ length: 18 }, (_, i) => ({
        id: i,
        status: ["PENDING", "PROCESSING", "COMPLETE"][i % 3],
      })),
    }) as ObjectJSONSchema;

    const items = (schema.properties?.events as ObjectJSONSchema).items as ObjectJSONSchema;
    const status = items.properties?.status as ObjectJSONSchema;
    expect(status.type).toBe("string");
    expect(status.oneOf).toEqual([
      { const: "COMPLETE", title: "COMPLETE" },
      { const: "PENDING", title: "PENDING" },
      { const: "PROCESSING", title: "PROCESSING" },
    ]);
  });

  it("wraps primitive root values in an object schema", () => {
    const schema = createSchemaFromJson("hello") as ObjectJSONSchema;
    expect(schema.type).toBe("object");
    expect((schema.properties?.value as ObjectJSONSchema).type).toBe("string");
    expect(schema.required).toEqual(["value"]);
  });
});
