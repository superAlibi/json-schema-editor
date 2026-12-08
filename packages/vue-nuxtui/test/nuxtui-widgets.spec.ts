import type { ObjectJSONSchema } from "@jse/core";
import { JsonSchemaEditor } from "@jse/vue";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { createNuxtUiEditorTheme, nuxtUiEditorTheme } from "../src/index.ts";

describe("@jse/vue-nuxtui widgets", () => {
  it("exports a theme preset with keyInput and titleInput widgets", () => {
    const theme = createNuxtUiEditorTheme();
    expect(theme.name).toBe("nuxtui");
    expect(theme.registry?.widgets?.keyInput).toBeTruthy();
    expect(theme.registry?.widgets?.titleInput).toBeTruthy();
    expect(nuxtUiEditorTheme.registry?.widgets?.keyInput).toBeTruthy();
  });

  it("renders nuxtui key + title inputs via themePreset", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            userId: { type: "string", title: "User ID" },
          },
        },
        themePreset: nuxtUiEditorTheme,
      },
    });

    const card = wrapper.find('[data-jse-property="userId"]');
    expect(card.exists()).toBe(true);

    await card.find("[data-jse-property-name]").trigger("click");
    await nextTick();
    expect(card.find('[data-jse-role="nuxtui-key-input"]').exists()).toBe(true);

    await card.find("[data-jse-property-title]").trigger("click");
    await nextTick();
    expect(card.find('[data-jse-role="nuxtui-title-input"]').exists()).toBe(true);

    const titleInput = card.find('[data-jse-role="nuxtui-title-input"] input');
    await titleInput.setValue("Account ID");
    await titleInput.trigger("blur");
    await nextTick();

    const latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect((latest.properties?.userId as ObjectJSONSchema).title).toBe("Account ID");
  });
});
