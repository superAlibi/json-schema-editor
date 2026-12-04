import type { ObjectJSONSchema } from "@jse/core";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { JsonSchemaEditor } from "../src/index.ts";

describe("Enum mode & Integer support", () => {
  it("exposes both integer and enum in TypeDropdown and switches cleanly", async () => {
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

    // Switch to integer first
    await card.find('[data-jse-type-option="integer"]').trigger("click");
    await nextTick();
    let latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect((latest.properties?.level as ObjectJSONSchema).type).toBe("integer");

    // Switch to enum
    await card.find("[data-jse-type-trigger]").trigger("click");
    await nextTick();
    await card.find('[data-jse-type-option="enum"]').trigger("click");
    await nextTick();

    latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(latest.properties?.level).toEqual({ type: "integer", enum: [] });

    // Expanding shows EnumEditor
    await card.find("[data-jse-expand-toggle]").trigger("click");
    await nextTick();
    expect(card.find('[data-jse-editor="enum"]').exists()).toBe(true);
  });

  it("hides enum option when enableEnumType is false while keeping integer", async () => {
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
  });
});
