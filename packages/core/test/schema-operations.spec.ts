import { describe, expect, it } from "vitest";
import {
  convertFieldType,
  deleteDeep,
  deriveEditorFieldType,
  getEnumValueType,
  getExistingKeysAtPath,
  getSubSchema,
  navigateToPath,
  normalizeEnumValues,
  type ObjectJSONSchema,
  renameDeepSafe,
  setDeep,
  setRequiredDeep,
} from "../src/index.ts";

describe("schema tree operations", () => {
  const root: ObjectJSONSchema = {
    type: "object",
    properties: {
      person: {
        type: "object",
        properties: {
          firstName: { type: "string" },
          address: {
            type: "object",
            properties: { city: { type: "string" } },
          },
        },
      },
      tags: {
        type: "array",
        items: {
          type: "object",
          properties: { label: { type: "string" } },
        },
      },
    },
  };

  it("navigates nested objects and array items", () => {
    expect(navigateToPath(root, [])).toBe(root);
    expect(navigateToPath(root, ["person", "address"])?.properties?.city).toBeDefined();
    expect(navigateToPath(root, ["tags"])?.properties?.label).toBeDefined();
    expect(navigateToPath(root, ["missing"])).toBeUndefined();
  });

  it("retrieves sub-schemas and existing keys", () => {
    expect(getSubSchema(root, ["person", "firstName"])).toEqual({ type: "string" });
    expect(getExistingKeysAtPath(root, [])).toEqual(["person", "tags"]);
    expect(getExistingKeysAtPath(root, ["person"])).toEqual(["firstName", "address"]);
  });

  it("performs immutable set/delete/rename/required operations", () => {
    const original = JSON.stringify(root);
    const withNew = setDeep(root, ["person"], "age", { type: "integer" });
    expect(JSON.stringify(root)).toBe(original);

    const req = setRequiredDeep(withNew, ["person"], "age", true);
    const renamed = renameDeepSafe(req, ["person"], "age", "years");
    expect(renamed.renamed).toBe(true);
    expect(
      ((renamed.schema as ObjectJSONSchema).properties?.person as ObjectJSONSchema).required,
    ).toEqual(["years"]);

    const deleted = deleteDeep(renamed.schema, ["person"], "years");
    expect(
      ((deleted as ObjectJSONSchema).properties?.person as ObjectJSONSchema).properties?.years,
    ).toBeUndefined();
  });
});

describe("enum mode helpers", () => {
  it("derives enum mode when enum is present without competing constraints", () => {
    expect(deriveEditorFieldType({ type: "string", enum: ["a", "b"] })).toBe("enum");
    expect(deriveEditorFieldType({ enum: ["a", 1] })).toBe("enum");
    expect(deriveEditorFieldType({ type: "integer", enum: [1, 2] })).toBe("enum");
    expect(deriveEditorFieldType({ type: "string", enum: ["a"], minLength: 1 })).toBe("string");
    expect(deriveEditorFieldType({ type: "string", enum: ["a"] }, false)).toBe("string");
  });

  it("converts between enum and standard types cleanly", () => {
    const toEnum = convertFieldType({ type: "integer", description: "Code" }, "enum");
    expect(toEnum).toEqual({ type: "integer", description: "Code", enum: [] });

    const backToString = convertFieldType(toEnum, "string");
    expect(backToString).toEqual({ type: "string", description: "Code" });
    expect(backToString.enum).toBeUndefined();
  });

  it("normalizes enum values by valueType and deduplicates", () => {
    expect(getEnumValueType({ enum: ["a", 1] })).toBe("mixed");
    expect(getEnumValueType({ type: "integer", enum: [1] })).toBe("integer");
    expect(normalizeEnumValues(["1", "2.9", "2.9", "bad"], "integer")).toEqual([1, 2]);
    expect(normalizeEnumValues(["a", "b", "a"], "string")).toEqual(["a", "b"]);
  });
});
