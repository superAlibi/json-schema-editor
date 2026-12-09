export { en } from "./en.ts";
export type { Translation } from "./types.ts";
export { zh } from "./zh.ts";
export {
  createTranslator,
  DEFAULT_LOCALE,
  type I18nConfig,
  type LocaleCode,
  listRegisteredLocales,
  type MessageKey,
  type MessageOverrides,
  registerLocale,
  resolveMessages,
  type TranslateFn,
} from "./resolve.ts";
