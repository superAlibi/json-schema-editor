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

describe("enum choice vs combinator helpers", () => {
  it("maps labeled const oneOf / legacy enum to enum, and mixed oneOf to combinator", () => {
    expect(
      deriveEditorFieldType({
        type: "string",
        oneOf: [
          { const: "a", title: "A" },
          { const: "b", title: "B" },
        ],
      }),
    ).toBe("enum");
    expect(deriveEditorFieldType({ enum: ["a", 1] })).toBe("enum");
    expect(
      deriveEditorFieldType({
        oneOf: [{ type: "string" }, { type: "number" }],
      }),
    ).toBe("oneOf");
    expect(
      deriveEditorFieldType({
        anyOf: [{ type: "string" }, { type: "null" }],
      }),
    ).toBe("anyOf");
    expect(deriveEditorFieldType({ allOf: [{ type: "object" }] })).toBe("allOf");
    expect(deriveEditorFieldType({ type: "string", enum: ["a"] }, false)).toBe("string");
    expect(deriveEditorFieldType({ $ref: "#/$defs/Address" })).toBe("ref");
  });

  it("converts to enum (labeled oneOf) and combinator defaults cleanly", () => {
    const toEnum = convertFieldType(
      { type: "integer", title: "Status", description: "Code" },
      "enum",
    );
    expect(toEnum).toEqual({
      type: "integer",
      title: "Status",
      description: "Code",
      oneOf: [],
    });

    const toCombinator = convertFieldType(
      { type: "string", title: "Pay", description: "Pay" },
      "oneOf",
    );
    expect(toCombinator).toEqual({
      title: "Pay",
      description: "Pay",
      oneOf: [{ type: "string" }, { type: "number" }],
    });

    const backToString = convertFieldType(toEnum, "string");
    expect(backToString).toEqual({ type: "string", title: "Status", description: "Code" });
    expect(backToString.oneOf).toBeUndefined();

    const toRef = convertFieldType({ type: "string", description: "Addr" }, "ref");
    expect(toRef).toEqual({ $ref: "", description: "Addr" });
    expect(convertFieldType({ $ref: "#/$defs/X" }, "ref")).toEqual({ $ref: "#/$defs/X" });
  });

  it("normalizes labeled oneOf options by valueType and deduplicates", () => {
    expect(getOneOfValueType({ enum: ["a", 1] })).toBe("mixed");
    expect(getOneOfValueType({ type: "integer", enum: [1] })).toBe("integer");
    expect(
      normalizeOneOfOptions(valuesToOneOfOptions(["1", "2.9", "2.9", "bad"]), "integer"),
    ).toEqual([
      { const: 1, title: "1" },
      { const: 2, title: "2" },
    ]);
  });
});
