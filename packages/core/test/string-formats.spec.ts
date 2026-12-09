import { describe, expect, it } from "vitest";
import { BUILTIN_STRING_FORMATS, resolveStringFormats } from "../src/index.ts";

describe("resolveStringFormats", () => {
  it("returns a copy of the built-in list by default", () => {
    const resolved = resolveStringFormats();
    expect(resolved).toEqual([...BUILTIN_STRING_FORMATS]);
    expect(resolved).not.toBe(BUILTIN_STRING_FORMATS as unknown as string[]);
  });

  it("appends a single string format without duplicating builtins", () => {
    expect(resolveStringFormats("phone")).toEqual([...BUILTIN_STRING_FORMATS, "phone"]);
    expect(resolveStringFormats("email")).toEqual([...BUILTIN_STRING_FORMATS]);
    expect(resolveStringFormats("  ")).toEqual([...BUILTIN_STRING_FORMATS]);
  });

  it("treats an array as a full override of built-ins", () => {
    expect(resolveStringFormats(["email", "phone"])).toEqual(["email", "phone"]);
    expect(resolveStringFormats([])).toEqual([]);
    expect(resolveStringFormats([...BUILTIN_STRING_FORMATS, "phone"])).toEqual([
      ...BUILTIN_STRING_FORMATS,
      "phone",
    ]);
  });
});
