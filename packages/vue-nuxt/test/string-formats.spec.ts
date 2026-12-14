import { BUILTIN_STRING_FORMATS } from "@jse-editor/core";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { JsonSchemaEditor } from "../src/index.ts";

async function expandStringField(wrapper: ReturnType<typeof mount>, name: string) {
  const card = wrapper.find(`[data-jse-property="${name}"]`);
  expect(card.exists()).toBe(true);
  await card.find("[data-jse-expand-toggle]").trigger("click");
  await nextTick();
  return card;
}

function formatOptionValues(wrapper: ReturnType<typeof mount>): string[] {
  const select = wrapper.find("[data-jse-string-format-select]");
  expect(select.exists()).toBe(true);
  return select.findAll("option").map((opt) => opt.element.value);
}

describe("stringFormats prop", () => {
  it("defaults to built-in formats plus none", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            email: { type: "string" },
          },
        },
      },
    });

    await expandStringField(wrapper, "email");
    expect(formatOptionValues(wrapper)).toEqual(["none", ...BUILTIN_STRING_FORMATS]);
  });

  it("appends a single string format", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            phone: { type: "string" },
          },
        },
        stringFormats: "phone",
      },
    });

    await expandStringField(wrapper, "phone");
    expect(formatOptionValues(wrapper)).toEqual(["none", ...BUILTIN_STRING_FORMATS, "phone"]);
  });

  it("replaces all built-ins when given an array", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            id: { type: "string" },
          },
        },
        stringFormats: ["email", "uri"],
      },
    });

    await expandStringField(wrapper, "id");
    expect(formatOptionValues(wrapper)).toEqual(["none", "email", "uri"]);
  });
});
