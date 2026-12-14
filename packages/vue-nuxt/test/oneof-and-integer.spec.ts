import type { ObjectJSONSchema } from "@jse-editor/core";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { JsonSchemaEditor } from "../src/index.ts";

describe("enum choice, combinator oneOf & Integer support", () => {
  it("exposes enum, oneOf, and integer; switches enum to labeled oneOf storage", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            level: { type: "string" },
          },
        },
      },
    });

    const card = wrapper.find('[data-jse-property="level"]');
    await card.find("[data-jse-type-trigger]").trigger("click");
    await nextTick();

    expect(card.find('[data-jse-type-option="integer"]').exists()).toBe(true);
    expect(card.find('[data-jse-type-option="enum"]').exists()).toBe(true);
    expect(card.find('[data-jse-type-option="oneOf"]').exists()).toBe(true);
    expect(card.find('[data-jse-type-option="anyOf"]').exists()).toBe(true);

    await card.find('[data-jse-type-option="integer"]').trigger("click");
    await nextTick();
    let latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect((latest.properties?.level as ObjectJSONSchema).type).toBe("integer");

    await card.find("[data-jse-type-trigger]").trigger("click");
    await nextTick();
    await card.find('[data-jse-type-option="enum"]').trigger("click");
    await nextTick();

    latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(latest.properties?.level).toEqual({ type: "integer", oneOf: [] });

    await card.find("[data-jse-expand-toggle]").trigger("click");
    await nextTick();
    expect(card.find('[data-jse-editor="oneof"]').exists()).toBe(true);
  });

  it("switches to combinator oneOf with default string|number branches", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            pay: { type: "string" },
          },
        },
      },
    });

    const card = wrapper.find('[data-jse-property="pay"]');
    await card.find("[data-jse-type-trigger]").trigger("click");
    await nextTick();
    await card.find('[data-jse-type-option="oneOf"]').trigger("click");
    await nextTick();

    const latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(latest.properties?.pay).toEqual({
      oneOf: [{ type: "string" }, { type: "number" }],
    });

    await card.find("[data-jse-expand-toggle]").trigger("click");
    await nextTick();
    expect(card.find('[data-jse-editor="oneOf"]').exists()).toBe(true);
  });

  it("hides enum option when enableEnumType is false while keeping combinators", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            count: { type: "integer" },
          },
        },
        enableEnumType: false,
      },
    });

    const card = wrapper.find('[data-jse-property="count"]');
    await card.find("[data-jse-type-trigger]").trigger("click");
    await nextTick();

    expect(card.find('[data-jse-type-option="integer"]').exists()).toBe(true);
    expect(card.find('[data-jse-type-option="enum"]').exists()).toBe(false);
    expect(card.find('[data-jse-type-option="oneOf"]').exists()).toBe(true);
  });

  it("hides only types listed in disabledFieldTypes and exposes ref", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            count: { type: "integer" },
          },
        },
        disabledFieldTypes: ["boolean", "allOf"],
      },
    });

    const card = wrapper.find('[data-jse-property="count"]');
    await card.find("[data-jse-type-trigger]").trigger("click");
    await nextTick();

    expect(card.find('[data-jse-type-option="integer"]').exists()).toBe(true);
    expect(card.find('[data-jse-type-option="boolean"]').exists()).toBe(false);
    expect(card.find('[data-jse-type-option="allOf"]').exists()).toBe(false);
    expect(card.find('[data-jse-type-option="ref"]').exists()).toBe(true);

    await card.find('[data-jse-type-option="ref"]').trigger("click");
    await nextTick();
    const latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(latest.properties?.count).toEqual({ $ref: "" });
  });
});
