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
  it("registers, lists by slot, and dispatches", () => {
    const registry = createRendererRegistry({
      initial: [
        defineRendererEntry({
          name: "dictKey",
          renderer: { kind: "key" },
          tester: rankWith(5, isSlot("keyInput")),
        }),
      ],
    });

    expect(registry.get("dictKey")?.name).toBe("dictKey");
    expect(registry.listBySlot("keyInput").map((e) => e.name)).toEqual(["dictKey"]);
    expect(
      registry.dispatch({
        slot: "keyInput",
        path: ["x"],
        schema: { type: "string" },
      })?.name,
    ).toBe("dictKey");
  });
});
