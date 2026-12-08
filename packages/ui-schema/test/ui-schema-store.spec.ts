import { describe, expect, it, vi } from "vitest";
import {
  compileEntriesToUiSchema,
  createUiSchemaStore,
  decompileUiSchemaToEntries,
  defineRendererEntry,
  isSlot,
  mergeThemePresets,
  rankWith,
  resolveUiSchemaAtPath,
} from "../src/index.ts";

describe("EditorUiSchema path resolution, decompile/compile, and independent store", () => {
  it("cascades ui:globalOptions, root ui:renderer, wildcard '*', and exact path overrides", () => {
    const uiSchema = {
      "ui:globalOptions": { dense: true, source: "global" },
      "ui:renderer": "catalogKey",
      "*": {
        "ui:classNames": "border-slate-200",
        "ui:options": { wildcardApplied: true },
      },
      country: {
        "ui:renderer": "dictImporter",
        "ui:options": { source: "country-dict", dictId: "iso-countries" },
        "ui:classNames": "bg-indigo-50",
      },
      profile: {
        role: {
          "ui:renderer": "rolePicker",
          "ui:readonly": true,
        },
      },
    };

    const countryNode = resolveUiSchemaAtPath(uiSchema, ["country"]);
    expect(countryNode["ui:renderer"]).toBe("dictImporter");
    expect(countryNode["ui:options"]).toEqual({
      dense: true,
      source: "country-dict",
      wildcardApplied: true,
      dictId: "iso-countries",
    });
    expect(countryNode["ui:classNames"]).toBe("border-slate-200 bg-indigo-50");

    const roleNode = resolveUiSchemaAtPath(uiSchema, ["profile", "role"]);
    expect(roleNode["ui:renderer"]).toBe("rolePicker");
    expect(roleNode["ui:readonly"]).toBe(true);
  });

  it("merges theme presets including renderers left-to-right", () => {
    const themeKey = defineRendererEntry({
      name: "themeKey",
      renderer: "T",
      tester: rankWith(2, isSlot("keyInput")),
    });
    const appKey = defineRendererEntry({
      name: "appKey",
      renderer: "A",
      tester: rankWith(5, isSlot("keyInput")),
    });

    const theme = mergeThemePresets(
      {
        name: "indigo",
        tokens: { "--jse-accent": "#4f46e5" },
        classes: { root: "rounded-xl", header: "bg-indigo-50" },
        renderers: [themeKey],
      },
      {
        classes: { header: "bg-indigo-100" },
        renderers: [appKey],
      },
    );

    expect(theme.tokens?.["--jse-accent"]).toBe("#4f46e5");
    expect(theme.classes).toEqual({ root: "rounded-xl", header: "bg-indigo-100" });
    expect(theme.renderers?.map((entry) => entry.name)).toEqual(["themeKey", "appKey"]);
  });

  it("decomposes and recompiles nested EditorUiSchema without loss", () => {
    const original = {
      "ui:renderer": "dictKey",
      "ui:options": { catalogGroup: "user" },
      country: {
        "ui:renderer": "dictOneOf",
        "ui:options": { preset: "countries" },
      },
    };

    const entries = decompileUiSchemaToEntries(original);
    const rebuilt = compileEntriesToUiSchema(entries);
    expect(rebuilt).toEqual(original);
  });

  it("notifies subscribers on independent UiSchemaStore mutations", () => {
    const store = createUiSchemaStore({ "ui:renderer": "dictKey" });
    const spy = vi.fn();
    store.subscribe(spy);

    store.patchAtPath(["country"], {
      "ui:renderer": "dictOneOf",
      "ui:options": { preset: "countries" },
    });

    expect(spy).toHaveBeenCalled();
    expect(store.getAtPath(["country"])["ui:renderer"]).toBe("dictOneOf");
    expect(store.getSnapshot().country).toEqual({
      "ui:renderer": "dictOneOf",
      "ui:options": { preset: "countries" },
    });
  });
});
