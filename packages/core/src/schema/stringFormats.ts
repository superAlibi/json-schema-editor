/**
 * Built-in JSON Schema `string.format` values offered by the visual editor.
 * Hosts may compose with {@link resolveStringFormats} or spread this list themselves.
 */
export const BUILTIN_STRING_FORMATS = [
  "date-time",
  "date",
  "time",
  "email",
  "uri",
  "uuid",
  "hostname",
  "ipv4",
  "ipv6",
] as const;

export type BuiltinStringFormat = (typeof BUILTIN_STRING_FORMATS)[number];

/**
 * Host customization for the string format picker:
 * - `string` — append one format to the built-in list
 * - `readonly string[]` — replace the entire built-in list
 */
export type StringFormatsConfig = string | readonly string[];

/**
 * Resolve the effective format value list for the string editor.
 *
 * @example Append
 * ```ts
 * resolveStringFormats("phone") // [...BUILTIN_STRING_FORMATS, "phone"]
 * ```
 *
 * @example Override
 * ```ts
 * resolveStringFormats(["email", "uri"]) // ["email", "uri"]
 * resolveStringFormats([...BUILTIN_STRING_FORMATS, "phone"]) // builtins + phone
 * ```
 */
export function resolveStringFormats(custom?: StringFormatsConfig | null): string[] {
  if (custom == null) {
    return [...BUILTIN_STRING_FORMATS];
  }

  if (typeof custom === "string") {
    const format = custom.trim();
    if (!format) {
      return [...BUILTIN_STRING_FORMATS];
    }
    if ((BUILTIN_STRING_FORMATS as readonly string[]).includes(format)) {
      return [...BUILTIN_STRING_FORMATS];
    }
    return [...BUILTIN_STRING_FORMATS, format];
  }

  return [...custom];
}
