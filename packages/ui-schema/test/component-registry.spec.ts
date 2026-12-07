import { describe, expect, it } from "vitest";
import { createComponentRegistry, defineComponentDefinition } from "../src/index.js";

describe("Component-as-Function Meta-Registry & propsSchema validation", () => {
  const DictKeyWidget = { name: "DictKeyWidget" };
  const DictOneOfWidget = { name: "DictOneOfWidget" };

  it("validates ui:options against component propsSchema and supports live propsSchema updates", () => {
    const registry = createComponentRegistry({
      initial: [
        defineComponentDefinition({
          name: "dictKey",
          kind: "widget",
          slot: "keyInput",
          title: "Dictionary Key Selector",
          propsSchema: {
            type: "object",
            properties: {
              prefix: { type: "string", minLength: 1 },
              catalogGroup: {
                type: "string",
                oneOf: [
                  { const: "user", title: "user" },
                  { const: "commerce", title: "commerce" },
                  { const: "geo", title: "geo" },
                ],
              },
              allowCustom: { type: "boolean", default: true },
            },
            required: ["catalogGroup"],
            additionalProperties: false,
          },
          defaultOptions: { allowCustom: true },
          component: DictKeyWidget,
        }),
        defineComponentDefinition({
          name: "dictOneOf",
          kind: "widget",
          slot: "oneOfInput",
          title: "Dictionary OneOf Importer",
          propsSchema: {
            type: "object",
            properties: {
              preset: {
                type: "string",
                oneOf: [
                  { const: "countries", title: "countries" },
                  { const: "roles", title: "roles" },
                  { const: "statuses", title: "statuses" },
                ],
              },
            },
            additionalProperties: false,
          },
          component: DictOneOfWidget,
        }),
      ],
    });

    expect(registry.listBySlot("keyInput").map((d) => d.name)).toEqual(["dictKey"]);
    expect(registry.toEditorRegistry().widgets?.dictKey).toBe(DictKeyWidget);

    // Valid options pass
    expect(
      registry.validateOptions("dictKey", { prefix: "user_", catalogGroup: "user" }).valid,
    ).toBe(true);

    // Missing required field or invalid oneOf fails
    const invalid = registry.validateOptions("dictKey", { catalogGroup: "invalid-group" });
    expect(invalid.valid).toBe(false);

    // Validate whole EditorUiSchema
    const issues = registry.validateUiSchema({
      "ui:keyWidget": "dictKey",
      "ui:options": { catalogGroup: "geo" },
      country: {
        "ui:oneOfWidget": "dictOneOf",
        "ui:options": { preset: "non-existent" },
      },
    });
    expect(issues).toHaveLength(1);
    expect(issues[0].path).toEqual(["country"]);
    expect(issues[0].widgetName).toBe("dictOneOf");

    // Closed-loop meta-edit: tighten propsSchema dynamically and re-validate
    const updated = registry.updatePropsSchema("dictKey", {
      type: "object",
      properties: {
        prefix: { type: "string", pattern: "^[a-z]+_$" },
        catalogGroup: {
          type: "string",
          oneOf: [
            { const: "user", title: "user" },
            { const: "commerce", title: "commerce" },
            { const: "geo", title: "geo" },
          ],
        },
        allowCustom: { type: "boolean" },
      },
      required: ["prefix", "catalogGroup"],
      additionalProperties: false,
    });
    expect(updated).toBe(true);

    expect(
      registry.validateOptions("dictKey", { prefix: "BAD-PREFIX", catalogGroup: "user" }).valid,
    ).toBe(false);
    expect(
      registry.validateOptions("dictKey", { prefix: "usr_", catalogGroup: "user" }).valid,
    ).toBe(true);

    // Decompile registry to JSON-safe manifest (no component references)
    const manifest = registry.decompileToManifest();
    expect(manifest).toHaveLength(2);
    expect(JSON.parse(JSON.stringify(manifest))[0].name).toBe("dictKey");
    expect("component" in manifest[0]).toBe(false);
  });
});
