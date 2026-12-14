import { describe, expect, it } from "vitest";
import { DEFAULT_TYPE_SELECTOR_NAME, propertyPathKey } from "../src/index.ts";

describe("@jse-editor/react framework exports", () => {
  it("exports registry wiring constants", () => {
    expect(DEFAULT_TYPE_SELECTOR_NAME).toBe("defaultTypeSelector");
  });

  it("exports pathKey helper", () => {
    expect(propertyPathKey(["a", "b"])).toBe("a\0b");
  });
});
