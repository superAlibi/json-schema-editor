import type { ObjectJSONSchema } from "@jse/core";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { JsonSchemaEditor } from "../src/index.ts";

describe("oneOf mode & Integer support", () => {
  it("exposes both integer and oneOf in TypeDropdown and switches cleanly", async () => {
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
    expect(card.find('[data-jse-type-option="oneOf"]').exists()).toBe(true);

    // Switch to integer first
    await card.find('[data-jse-type-option="integer"]').trigger("click");
    await nextTick();
    let latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect((latest.properties?.level as ObjectJSONSchema).type).toBe("integer");

    // Switch to oneOf
    await card.find("[data-jse-type-trigger]").trigger("click");
    await nextTick();
    await card.find('[data-jse-type-option="oneOf"]').trigger("click");
    await nextTick();

    latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(latest.properties?.level).toEqual({ type: "integer", oneOf: [] });

    // Expanding shows OneOfEditor
    await card.find("[data-jse-expand-toggle]").trigger("click");
    await nextTick();
    expect(card.find('[data-jse-editor="oneof"]').exists()).toBe(true);
  });

  it("hides oneOf option when enableOneOfType is false while keeping integer", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            count: { type: "integer" },
          },
        },
        enableOneOfType: false,
      },
    });

    const card = wrapper.find('[data-jse-property="count"]');
    await card.find("[data-jse-type-trigger]").trigger("click");
    await nextTick();

    expect(card.find('[data-jse-type-option="integer"]').exists()).toBe(true);
    expect(card.find('[data-jse-type-option="oneOf"]').exists()).toBe(false);
  });
});
