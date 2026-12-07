import { describe, expect, it } from "vitest";
import { buildValidationTree, en, type JSONSchema, validateSchemaByType } from "../src/index.ts";

describe("validationTree", () => {
  it("validates string minLength <= maxLength", () => {
    const ok = validateSchemaByType({ type: "string", minLength: 2, maxLength: 5 }, "string", en);
    expect(ok.success).toBe(true);

    const bad = validateSchemaByType({ type: "string", minLength: 10, maxLength: 5 }, "string", en);
    expect(bad.success).toBe(false);
    expect(bad.errors?.[0]?.path[0]).toBe("length");
  });

  it("validates integer and number range and oneOf bounds", () => {
    const badRange = validateSchemaByType(
      { type: "integer", minimum: 10, maximum: 5 },
      "integer",
      en,
    );
    expect(badRange.success).toBe(false);

    const badOneOf = validateSchemaByType(
      {
        type: "integer",
        minimum: 1,
        maximum: 5,
        oneOf: [
          { const: 1, title: "One" },
          { const: 10, title: "Ten" },
        ],
      },
      "integer",
      en,
    );
    expect(badOneOf.success).toBe(false);
    expect(badOneOf.errors?.some((e) => e.path[0] === "oneOf")).toBe(true);
  });

  it("builds cumulative error counts across nested objects", () => {
    const schema: JSONSchema = {
      type: "object",
      properties: {
        user: {
          type: "object",
          properties: {
            username: { type: "string", minLength: 10, maxLength: 3 },
            age: { type: "integer", minimum: 50, maximum: 10 },
          },
        },
      },
    };

    const tree = buildValidationTree(schema, en);
    expect(tree.cumulativeChildrenErrors).toBe(2);
    expect(tree.children.user.cumulativeChildrenErrors).toBe(2);
    expect(tree.children.user.children.username.validation.success).toBe(false);
    expect(tree.children.user.children.age.validation.success).toBe(false);
  });
});
