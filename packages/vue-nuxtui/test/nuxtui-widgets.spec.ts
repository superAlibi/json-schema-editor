import type { ObjectJSONSchema } from "@jse/core";
import { JsonSchemaEditor } from "@jse/vue";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { createNuxtUiEditorTheme, nuxtUiEditorTheme } from "../src/index.ts";

describe("@jse/vue-nuxtui renderers", () => {
  it("exports a theme preset with key/title renderers", () => {
    const theme = createNuxtUiEditorTheme();
    expect(theme.name).toBe("nuxtui");
    expect(theme.renderers?.some((entry) => entry.name === "nuxtUiKeyInput")).toBe(true);
    expect(theme.renderers?.some((entry) => entry.name === "nuxtUiTitleInput")).toBe(true);
    expect(nuxtUiEditorTheme.renderers?.length).toBeGreaterThan(0);
  });

  it("does not bake light-only color tokens into inline preset (dark via CSS)", () => {
    const theme = createNuxtUiEditorTheme();
    const tokens = theme.tokens ?? {};
    expect(tokens["--jse-border"]).toBeUndefined();
    expect(tokens["--jse-accent"]).toBeUndefined();
    expect(tokens["--jse-primary"]).toBeUndefined();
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
        hidePropertyMeta: false,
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
