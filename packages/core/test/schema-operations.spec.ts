import { describe, expect, it } from "vitest";
import {
  convertFieldType,
  deleteDeep,
  deriveEditorFieldType,
  getExistingKeysAtPath,
  getOneOfValueType,
  getSubSchema,
  navigateToPath,
  normalizeOneOfOptions,
  type ObjectJSONSchema,
  renameDeepSafe,
  setDeep,
  setRequiredDeep,
  valuesToOneOfOptions,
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

describe("oneOf mode helpers", () => {
  it("derives oneOf mode for const branches and legacy enum (read-compat)", () => {
    expect(
      deriveEditorFieldType({
        type: "string",
        oneOf: [
          { const: "a", title: "A" },
          { const: "b", title: "B" },
        ],
      }),
    ).toBe("oneOf");
    expect(deriveEditorFieldType({ enum: ["a", 1] })).toBe("oneOf");
    expect(deriveEditorFieldType({ type: "integer", enum: [1, 2] })).toBe("oneOf");
    expect(deriveEditorFieldType({ type: "string", enum: ["a"], minLength: 1 })).toBe("string");
    expect(deriveEditorFieldType({ type: "string", enum: ["a"] }, false)).toBe("string");
  });

  it("converts between oneOf and standard types cleanly", () => {
    const toOneOf = convertFieldType({ type: "integer", description: "Code" }, "oneOf");
    expect(toOneOf).toEqual({ type: "integer", description: "Code", oneOf: [] });

    const backToString = convertFieldType(toOneOf, "string");
    expect(backToString).toEqual({ type: "string", description: "Code" });
    expect(backToString.oneOf).toBeUndefined();
    expect(backToString.enum).toBeUndefined();
  });

  it("normalizes oneOf options by valueType and deduplicates", () => {
    expect(getOneOfValueType({ enum: ["a", 1] })).toBe("mixed");
    expect(getOneOfValueType({ type: "integer", enum: [1] })).toBe("integer");
    expect(
      normalizeOneOfOptions(valuesToOneOfOptions(["1", "2.9", "2.9", "bad"]), "integer"),
    ).toEqual([
      { const: 1, title: "1" },
      { const: 2, title: "2" },
    ]);
    expect(normalizeOneOfOptions(valuesToOneOfOptions(["a", "b", "a"]), "string")).toEqual([
      { const: "a", title: "a" },
      { const: "b", title: "b" },
    ]);
  });
});
