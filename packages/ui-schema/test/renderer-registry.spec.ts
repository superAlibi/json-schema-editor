import { describe, expect, it } from "vitest";
import {
  createRendererRegistry,
  defineRendererEntry,
  dispatchRenderer,
  isSlot,
  pathEndsWith,
  rankWith,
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

  it("matches pathEndsWith for path-scoped overrides", () => {
    const countryKey = defineRendererEntry({
      name: "countryKey",
      renderer: "D",
      tester: rankWith(5, isSlot("keyInput"), pathEndsWith("country")),
    });
    expect(
      dispatchRenderer([countryKey], {
        slot: "keyInput",
        path: ["profile", "country"],
        schema: { type: "string" },
      })?.name,
    ).toBe("countryKey");
    expect(
      dispatchRenderer([countryKey], {
        slot: "keyInput",
        path: ["profile", "role"],
        schema: { type: "string" },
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
