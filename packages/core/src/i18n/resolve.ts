import { en } from "./en.ts";
import { zh } from "./zh.ts";
import type { Translation } from "./types.ts";

/** Opaque locale id (`"en"`, `"zh"`, …). Exact match only — no BCP-47 fallback in v1. */
export type LocaleCode = string;

/** Stable key of the built-in `Translation` catalog. */
export type MessageKey = keyof Translation;

/** Partial overlay used to override or extend registered catalogs. */
export type MessageOverrides = Partial<Translation>;

/** Host injection shape for optional locale + message overlays. */
export type I18nConfig = {
  /** Defaults to {@link DEFAULT_LOCALE}. */
  locale?: LocaleCode;
  /** Shallow-merged on top of the resolved locale catalog. */
  messages?: MessageOverrides;
};

export const DEFAULT_LOCALE: LocaleCode = "en";

const catalogs = new Map<LocaleCode, Translation>();

function cloneCatalog(messages: Translation): Translation {
  return { ...messages };
}

/** Seed built-in catalogs (idempotent for re-imports in tests). */
export function ensureBuiltinLocales(): void {
  if (!catalogs.has("en")) catalogs.set("en", cloneCatalog(en));
  if (!catalogs.has("zh")) catalogs.set("zh", cloneCatalog(zh));
}

ensureBuiltinLocales();

/**
 * Register or update a locale catalog.
 * Unregistered locales start from English, then merge `messages`.
 * Re-registration merges onto the existing catalog for that locale.
 */
export function registerLocale(
  locale: LocaleCode,
  messages: Translation | MessageOverrides,
): void {
  ensureBuiltinLocales();
  const base = catalogs.get(locale) ?? catalogs.get(DEFAULT_LOCALE) ?? en;
  catalogs.set(locale, { ...base, ...messages });
}

/** Return registered locale codes (order not significant). */
export function listRegisteredLocales(): LocaleCode[] {
  ensureBuiltinLocales();
  return [...catalogs.keys()];
}

/**
 * Resolve a full `Translation` catalog.
 * Merge order: English builtin → registered locale → `config.messages`.
 */
export function resolveMessages(config?: I18nConfig): Translation {
  ensureBuiltinLocales();
  const locale = config?.locale ?? DEFAULT_LOCALE;
  const base = catalogs.get(locale) ?? catalogs.get(DEFAULT_LOCALE) ?? en;
  if (!config?.messages) return cloneCatalog(base);
  return { ...base, ...config.messages };
}

export type TranslateFn = (
  key: MessageKey,
  params?: Record<string, string | number>,
) => string;

/**
 * Lightweight translator over {@link resolveMessages}.
 * Replaces `{param}` tokens; does not implement ICU / plurals.
 */
export function createTranslator(config?: I18nConfig): TranslateFn {
  const catalog = resolveMessages(config);
  return (key, params) => {
    let text: string = catalog[key] ?? String(key);
    if (!params) return text;
    for (const [name, value] of Object.entries(params)) {
      text = text.split(`{${name}}`).join(String(value));
    }
    return text;
  };
}

/** Test helper: reset registry to built-in `en` / `zh` only. */
export function resetLocaleRegistryForTests(): void {
  catalogs.clear();
  ensureBuiltinLocales();
}
