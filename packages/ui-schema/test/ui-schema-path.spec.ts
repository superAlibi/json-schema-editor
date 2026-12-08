import { describe, expect, it } from "vitest";
import {
  compileEntriesToUiSchema,
  decompileUiSchemaToEntries,
  resolveUiSchemaAtPath,
} from "../src/index.ts";

describe("path EditorUiSchema helpers", () => {
  it("merges ui:globalOptions into leaf ui:options", () => {
    const node = resolveUiSchemaAtPath(
      {
        "ui:globalOptions": { catalogGroup: "user" },
        country: { "ui:options": { preset: "countries" } },
      },
      ["country"],
    );
    expect(node["ui:options"]).toMatchObject({
      catalogGroup: "user",
      preset: "countries",
    });
  });

  it("round-trips flat entries through compile/decompile", () => {
    const original = {
      "ui:renderer": "dictKey",
      country: { "ui:options": { preset: "countries" } },
    };
    const entries = decompileUiSchemaToEntries(original);
    const rebuilt = compileEntriesToUiSchema(entries);
    expect(rebuilt["ui:renderer"]).toBe("dictKey");
    expect((rebuilt.country as { "ui:options"?: Record<string, unknown> })["ui:options"]).toEqual({
      preset: "countries",
    });
  });
});
