import { describe, expect, it } from "vitest";
import {
  mergeEditorRegistries,
  mergeThemePresets,
  resolveUiSchemaAtPath,
  resolveWidgetRef,
} from "../src/index.ts";

describe("RJSF-inspired Editor UI layer (editorUiSchema & Registry)", () => {
  it("cascades ui:globalOptions, root directives, wildcard '*', and exact path overrides", () => {
    const uiSchema = {
      "ui:globalOptions": { dense: true, source: "global" },
      "ui:keyWidget": "catalogKey",
      "*": {
        "ui:classNames": "border-slate-200",
        "ui:options": { wildcardApplied: true },
      },
      country: {
        "ui:enumWidget": "dictImporter",
        "ui:options": { source: "country-dict", dictId: "iso-countries" },
        "ui:classNames": "bg-indigo-50",
      },
      profile: {
        role: {
          "ui:enumWidget": "rolePicker",
          "ui:readonly": true,
        },
      },
    };

    const countryNode = resolveUiSchemaAtPath(uiSchema, ["country"]);
    expect(countryNode["ui:keyWidget"]).toBe("catalogKey");
    expect(countryNode["ui:enumWidget"]).toBe("dictImporter");
    expect(countryNode["ui:options"]).toEqual({
      dense: true,
      source: "country-dict",
      wildcardApplied: true,
      dictId: "iso-countries",
    });
    expect(countryNode["ui:classNames"]).toBe("border-slate-200 bg-indigo-50");

    const roleNode = resolveUiSchemaAtPath(uiSchema, ["profile", "role"]);
    expect(roleNode["ui:enumWidget"]).toBe("rolePicker");
    expect(roleNode["ui:readonly"]).toBe(true);
    expect(roleNode["ui:keyWidget"]).toBe("catalogKey");
  });

  it("resolves named widgets from registry and direct component references", () => {
    const CatalogKey = { name: "CatalogKey" };
    const InlineWidget = { name: "InlineWidget" };
    const widgets = { catalogKey: CatalogKey };

    expect(resolveWidgetRef("catalogKey", widgets)).toBe(CatalogKey);
    expect(resolveWidgetRef("unknown", widgets)).toBeUndefined();
    expect(resolveWidgetRef(InlineWidget, widgets)).toBe(InlineWidget);
  });

  it("merges registries and theme presets in precedence order", () => {
    const BaseKey = { name: "BaseKey" };
    const OverrideKey = { name: "OverrideKey" };
    const ThemeEnum = { name: "ThemeEnum" };

    const merged = mergeEditorRegistries(
      { widgets: { keyInput: BaseKey, enumInput: ThemeEnum } },
      { widgets: { keyInput: OverrideKey } },
    );

    expect(merged.widgets.keyInput).toBe(OverrideKey);
    expect(merged.widgets.enumInput).toBe(ThemeEnum);

    const theme = mergeThemePresets(
      {
        name: "indigo",
        tokens: { "--jse-accent": "#4f46e5" },
        classes: { root: "rounded-xl", header: "bg-indigo-50" },
        registry: { widgets: { enumInput: ThemeEnum } },
      },
      { header: "bg-indigo-100" },
    );

    expect(theme.tokens["--jse-accent"]).toBe("#4f46e5");
    expect(theme.classes).toEqual({ root: "rounded-xl", header: "bg-indigo-100" });
    expect(theme.registry?.widgets?.enumInput).toBe(ThemeEnum);
  });
});
