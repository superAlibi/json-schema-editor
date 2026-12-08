import { describe, expect, it } from "vitest";
import {
  createRendererRegistry,
  defineRendererEntry,
  dispatchRenderer,
  isSlot,
  NOT_APPLICABLE,
  optionIs,
  rankWith,
  resolveUiSchemaAtPath,
} from "../src/index.ts";

describe("tester + dispatch", () => {
  it("picks highest rank and later entry on ties", () => {
    const low = defineRendererEntry({
      name: "low",
      renderer: "A",
      tester: rankWith(1, isSlot("keyInput")),
    });
    const high = defineRendererEntry({
      name: "high",
      renderer: "B",
      tester: rankWith(5, isSlot("keyInput")),
    });
    const tieLater = defineRendererEntry({
      name: "tie",
      renderer: "C",
      tester: rankWith(5, isSlot("keyInput")),
    });

    expect(
      dispatchRenderer([low, high], {
        slot: "keyInput",
        path: [],
        schema: { type: "string" },
      })?.name,
    ).toBe("high");

    expect(
      dispatchRenderer([high, tieLater], {
        slot: "keyInput",
        path: [],
        schema: { type: "string" },
      })?.name,
    ).toBe("tie");
  });

  it("honors ui:renderer force over testers", () => {
    const forced = defineRendererEntry({
      name: "forced",
      renderer: "F",
      tester: () => NOT_APPLICABLE,
    });
    const natural = defineRendererEntry({
      name: "natural",
      renderer: "N",
      tester: rankWith(10, isSlot("typeSelector")),
    });

    const uiNode = resolveUiSchemaAtPath({ "ui:renderer": "forced" }, []);
    expect(
      dispatchRenderer([natural, forced], {
        slot: "typeSelector",
        path: [],
        schema: { type: "string" },
        uiNode,
      })?.name,
    ).toBe("forced");
  });

  it("matches optionIs against resolved ui:options", () => {
    const catalog = defineRendererEntry({
      name: "dictKey",
      renderer: "D",
      tester: rankWith(5, isSlot("keyInput"), optionIs("catalogGroup")),
    });
    const uiNode = resolveUiSchemaAtPath(
      { "ui:options": { catalogGroup: "user" } },
      [],
    );
    expect(
      dispatchRenderer([catalog], {
        slot: "keyInput",
        path: ["x"],
        schema: { type: "string" },
        uiNode,
      })?.name,
    ).toBe("dictKey");
    expect(
      dispatchRenderer([catalog], {
        slot: "keyInput",
        path: ["x"],
        schema: { type: "string" },
        uiNode: {},
      }),
    ).toBeUndefined();
  });
});

describe("createRendererRegistry", () => {
  it("validates ui:options via propsSchema and decompiles manifest", () => {
    const registry = createRendererRegistry({
      initial: [
        defineRendererEntry({
          name: "dictKey",
          renderer: {},
          tester: rankWith(5, isSlot("keyInput")),
          propsSchema: {
            type: "object",
            properties: {
              catalogGroup: {
                type: "string",
                oneOf: [{ const: "user" }, { const: "geo" }],
              },
            },
            required: ["catalogGroup"],
          },
        }),
      ],
    });

    expect(registry.validateOptions("dictKey", { catalogGroup: "user" }).valid).toBe(true);
    expect(registry.validateOptions("dictKey", { catalogGroup: "nope" }).valid).toBe(false);

    const issues = registry.validateUiSchema({
      "ui:renderer": "dictKey",
      "ui:options": { catalogGroup: "geo" },
    });
    expect(issues).toHaveLength(0);

    expect(registry.decompileToManifest()[0]?.name).toBe("dictKey");
  });

  it("decompileToManifest clones Vue-like reactive Proxy propsSchema", () => {
    const propsSchema = new Proxy(
      {
        type: "object",
        title: "DictKeySelectOptions",
        properties: {
          catalogGroup: { type: "string" },
        },
        required: ["catalogGroup"],
      },
      {
        get(target, prop, receiver) {
          return Reflect.get(target, prop, receiver);
        },
      },
    );

    // Mimic browsers: structuredClone rejects many Proxies
    expect(() => structuredClone(propsSchema)).toThrow();

    const registry = createRendererRegistry({
      initial: [
        defineRendererEntry({
          name: "dictKey",
          renderer: {},
          tester: rankWith(5, isSlot("keyInput")),
          propsSchema: propsSchema as never,
          defaultOptions: new Proxy(
            { catalogGroup: "user" },
            {
              get(target, prop, receiver) {
                return Reflect.get(target, prop, receiver);
              },
            },
          ) as never,
        }),
      ],
    });

    const manifest = registry.decompileToManifest();
    expect(manifest).toHaveLength(1);
    expect(manifest[0]?.propsSchema).toEqual({
      type: "object",
      title: "DictKeySelectOptions",
      properties: {
        catalogGroup: { type: "string" },
      },
      required: ["catalogGroup"],
    });
    expect(manifest[0]?.defaultOptions).toEqual({ catalogGroup: "user" });
  });
});
