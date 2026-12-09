import { beforeEach, describe, expect, it } from "vitest";
import {
  createTranslator,
  DEFAULT_LOCALE,
  en,
  listRegisteredLocales,
  registerLocale,
  resolveMessages,
  zh,
} from "../src/index.ts";
import { resetLocaleRegistryForTests } from "../src/i18n/resolve.ts";

describe("i18n resolve / registerLocale", () => {
  beforeEach(() => {
    resetLocaleRegistryForTests();
  });

  it("defaults to English when config is omitted", () => {
    expect(DEFAULT_LOCALE).toBe("en");
    expect(resolveMessages().schemaEditorTitle).toBe(en.schemaEditorTitle);
    expect(resolveMessages({}).fieldAddNewButton).toBe(en.fieldAddNewButton);
  });

  it("resolves built-in zh without host registration", () => {
    expect(resolveMessages({ locale: "zh" }).schemaEditorTitle).toBe(
      zh.schemaEditorTitle,
    );
    expect(listRegisteredLocales().sort()).toEqual(["en", "zh"]);
  });

  it("overlays partial messages on the selected locale", () => {
    const catalog = resolveMessages({
      locale: "zh",
      messages: { fieldAddNewButton: "新增属性" },
    });
    expect(catalog.fieldAddNewButton).toBe("新增属性");
    expect(catalog.schemaEditorTitle).toBe(zh.schemaEditorTitle);
  });

  it("falls back to English for unknown locales, then applies overlays", () => {
    const catalog = resolveMessages({
      locale: "fr-UNKNOWN",
      messages: { collapse: "Réduire" },
    });
    expect(catalog.collapse).toBe("Réduire");
    expect(catalog.expand).toBe(en.expand);
  });

  it("registerLocale merges onto English for a new locale", () => {
    registerLocale("ja", {
      fieldAddNewButton: "フィールドを追加",
      schemaEditorTitle: "JSON Schema エディター",
    });
    const catalog = resolveMessages({ locale: "ja" });
    expect(catalog.fieldAddNewButton).toBe("フィールドを追加");
    expect(catalog.schemaEditorTitle).toBe("JSON Schema エディター");
    expect(catalog.expand).toBe(en.expand);
    expect(listRegisteredLocales()).toContain("ja");
  });

  it("registerLocale merges onto an existing locale catalog", () => {
    registerLocale("zh", { fieldAddNewButton: "自定义添加" });
    expect(resolveMessages({ locale: "zh" }).fieldAddNewButton).toBe("自定义添加");
    expect(resolveMessages({ locale: "zh" }).schemaEditorTitle).toBe(
      zh.schemaEditorTitle,
    );
  });

  it("createTranslator interpolates {param} tokens", () => {
    const t = createTranslator({ locale: "en" });
    expect(t("validatorErrorCount", { count: 3 })).toBe(
      "3 validation errors detected",
    );
    expect(t("validatorErrorLocationLineOnly", { line: 12 })).toBe("Line 12");
  });
});
