import { describe, expect, it, vi } from "vitest";
import {
  compileEntriesToUiSchema,
  createUiSchemaStore,
  decompileUiSchemaToEntries,
  mergeEditorRegistries,
  mergeThemePresets,
  resolveUiSchemaAtPath,
  resolveWidgetRef,
} from "../src/index.js";

describe("EditorUiSchema path resolution, decompile/compile, and independent store", () => {
  it("cascades ui:globalOptions, root directives, wildcard '*', and exact path overrides", () => {
    const uiSchema = {
      "ui:globalOptions": { dense: true, source: "global" },
      "ui:keyWidget": "catalogKey",
      "*": {
        "ui:classNames": "border-slate-200",
        "ui:options": { wildcardApplied: true },
      },
      country: {
        "ui:oneOfWidget": "dictImporter",
        "ui:options": { source: "country-dict", dictId: "iso-countries" },
        "ui:classNames": "bg-indigo-50",
      },
      profile: {
        role: {
          "ui:oneOfWidget": "rolePicker",
          "ui:readonly": true,
        },
      },
    };

    const countryNode = resolveUiSchemaAtPath(uiSchema, ["country"]);
    expect(countryNode["ui:keyWidget"]).toBe("catalogKey");
    expect(countryNode["ui:oneOfWidget"]).toBe("dictImporter");
    expect(countryNode["ui:options"]).toEqual({
      dense: true,
      source: "country-dict",
      wildcardApplied: true,
      dictId: "iso-countries",
    });
    expect(countryNode["ui:classNames"]).toBe("border-slate-200 bg-indigo-50");

    const roleNode = resolveUiSchemaAtPath(uiSchema, ["profile", "role"]);
    expect(roleNode["ui:oneOfWidget"]).toBe("rolePicker");
    expect(roleNode["ui:readonly"]).toBe(true);
    expect(roleNode["ui:keyWidget"]).toBe("catalogKey");
  });

  it("resolves named widgets from registry, direct component references, and default slot", () => {
    const CatalogKey = { name: "CatalogKey" };
    const DefaultKey = { name: "DefaultKey" };
    const InlineWidget = { name: "InlineWidget" };
    const registry = { widgets: { catalogKey: CatalogKey, keyInput: DefaultKey } };

    expect(resolveWidgetRef("catalogKey", registry, "keyInput")).toBe(CatalogKey);
    expect(resolveWidgetRef("unknown", registry, "keyInput")).toBeUndefined();
    expect(resolveWidgetRef(InlineWidget, registry, "keyInput")).toBe(InlineWidget);
    expect(resolveWidgetRef(undefined, registry, "keyInput")).toBe(DefaultKey);
  });

  it("merges registries and theme presets in precedence order", () => {
    const BaseKey = { name: "BaseKey" };
    const OverrideKey = { name: "OverrideKey" };
    const ThemeOneOf = { name: "ThemeOneOf" };

    const merged = mergeEditorRegistries(
      { widgets: { keyInput: BaseKey, oneOfInput: ThemeOneOf } },
      { widgets: { keyInput: OverrideKey } },
    );

    expect(merged.widgets?.keyInput).toBe(OverrideKey);

    const themePreserved = mergeEditorRegistries(
      { widgets: { keyInput: BaseKey, titleInput: ThemeOneOf } },
      { widgets: { keyInput: undefined, titleInput: undefined } },
    );
    expect(themePreserved.widgets?.keyInput).toBe(BaseKey);
    expect(themePreserved.widgets?.titleInput).toBe(ThemeOneOf);
    expect(merged.widgets?.oneOfInput).toBe(ThemeOneOf);

    const theme = mergeThemePresets(
      {
        name: "indigo",
        tokens: { "--jse-accent": "#4f46e5" },
        classes: { root: "rounded-xl", header: "bg-indigo-50" },
        registry: { widgets: { oneOfInput: ThemeOneOf } },
      },
      { classes: { header: "bg-indigo-100" } },
    );

    expect(theme.tokens?.["--jse-accent"]).toBe("#4f46e5");
    expect(theme.classes).toEqual({ root: "rounded-xl", header: "bg-indigo-100" });
    expect(theme.registry?.widgets?.oneOfInput).toBe(ThemeOneOf);
  });

  it("decomposes and recompiles nested EditorUiSchema without loss", () => {
    const original = {
      "ui:keyWidget": "dictKey",
      country: {
        "ui:oneOfWidget": "dictOneOf",
        "ui:options": { dictId: "iso-3166", maxItems: 50 },
      },
      nested: {
        status: {
          "ui:readonly": true,
          "ui:placeholder": "Select status",
        },
      },
    };

    const entries = decompileUiSchemaToEntries(original);
    expect(entries).toHaveLength(3);
    expect(entries.map((e) => e.path)).toEqual([[], ["country"], ["nested", "status"]]);

    const recompiled = compileEntriesToUiSchema(entries);
    expect(recompiled).toEqual(original);
  });

  it("manages UI definitions independently via createUiSchemaStore", () => {
    const store = createUiSchemaStore({
      country: { "ui:oneOfWidget": "dictOneOf" },
    });
    const listener = vi.fn();
    const unsub = store.subscribe(listener);

    store.patchAtPath(["country"], { "ui:options": { dictId: "iso-countries" } });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getAtPath(["country"])).toEqual({
      "ui:oneOfWidget": "dictOneOf",
      "ui:options": { dictId: "iso-countries" },
    });

    store.setOptionsAtPath(["country"], { dictId: "http-status", allowCustom: false });
    expect(store.getAtPath(["country"])["ui:options"]).toEqual({
      dictId: "http-status",
      allowCustom: false,
    });

    store.removeAtPath(["country"]);
    expect(store.getEntries()).toEqual([]);

    unsub();
    store.setAtPath(["role"], { "ui:readonly": true });
    expect(listener).toHaveBeenCalledTimes(3);
  });
});
