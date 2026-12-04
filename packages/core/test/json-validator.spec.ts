import { describe, expect, it } from "vitest";
import {
  extractErrorPosition,
  findLineNumberForPath,
  type JSONSchema,
  validateJson,
} from "../src/index.ts";

describe("jsonValidator", () => {
  it("finds line and column for top-level and nested paths", () => {
    const jsonStr = `{\n"a": "a",\n"aa": {\n  "a": "a"\n}}`;
    expect(findLineNumberForPath(jsonStr, "/a")).toEqual({ line: 2, column: 1 });
    const nested = findLineNumberForPath(jsonStr, "/aa/a");
    expect(nested?.line).toBe(4);
    expect(nested?.column).toBeGreaterThan(0);
  });

  it("extracts error position from syntax errors", () => {
    const jsonStr = `{\n  "name": "John",\n  "age": 30\n}`;
    expect(extractErrorPosition(new Error("Unexpected token at line 3 column 4"), jsonStr)).toEqual(
      { line: 3, column: 4 },
    );
  });

  it("validates valid and invalid JSON including enum and integer constraints", () => {
    const schema: JSONSchema = {
      type: "object",
      properties: {
        name: { type: "string" },
        age: { type: "integer", minimum: 18 },
        role: { type: "string", enum: ["admin", "member"] },
      },
      required: ["name", "role"],
    };

    expect(validateJson(`{"name": "Alice", "age": 25, "role": "admin"}`, schema).valid).toBe(true);

    const invalid = validateJson(`{"name": "Bob", "age": 12, "role": "guest"}`, schema);
    expect(invalid.valid).toBe(false);
    expect(invalid.errors?.some((e) => e.path === "/age")).toBe(true);
    expect(invalid.errors?.some((e) => e.path === "/role")).toBe(true);
  });

  it("reports empty input and invalid JSON syntax", () => {
    expect(validateJson("   ", { type: "object" }).valid).toBe(false);
    const syntax = validateJson(`{ "bad": }`, { type: "object" });
    expect(syntax.valid).toBe(false);
    expect(syntax.errors?.[0]?.path).toBe("/");
  });
});
