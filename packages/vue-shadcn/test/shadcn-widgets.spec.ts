import type { ObjectJSONSchema } from "@jse/core";
import { JsonSchemaEditor } from "@jse/vue";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { createShadcnEditorTheme, shadcnEditorTheme } from "../src/index.ts";

describe("@jse/vue-shadcn renderers", () => {
  it("exports a theme preset with key/title renderers", () => {
    const theme = createShadcnEditorTheme();
    expect(theme.name).toBe("shadcn");
    expect(theme.renderers?.some((entry) => entry.name === "shadcnKeyInput")).toBe(true);
    expect(theme.renderers?.some((entry) => entry.name === "shadcnTitleInput")).toBe(true);
    expect(shadcnEditorTheme.renderers?.length).toBeGreaterThan(0);
  });

  it("does not bake light-only color tokens into inline preset (dark via CSS)", () => {
    const theme = createShadcnEditorTheme();
    const tokens = theme.tokens ?? {};
    expect(tokens["--jse-border"]).toBeUndefined();
    expect(tokens["--jse-accent"]).toBeUndefined();
    expect(tokens["--jse-radius"]).toBeUndefined();
  });

  it("renders shadcn key + title inputs via themePreset", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            userId: { type: "string", title: "User ID" },
          },
        },
        themePreset: shadcnEditorTheme,
        hidePropertyMeta: false,
      },
    });

    const card = wrapper.find('[data-jse-property="userId"]');
    expect(card.exists()).toBe(true);

    await card.find("[data-jse-property-name]").trigger("click");
    await nextTick();
    expect(card.find('[data-jse-role="shadcn-key-input"]').exists()).toBe(true);

    await card.find("[data-jse-property-title]").trigger("click");
    await nextTick();
    expect(card.find('[data-jse-role="shadcn-title-input"]').exists()).toBe(true);

    const titleInput = card.find('[data-jse-role="shadcn-title-input"] input');
    await titleInput.setValue("Account ID");
    await titleInput.trigger("blur");
    await nextTick();

    const latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect((latest.properties?.userId as ObjectJSONSchema).title).toBe("Account ID");
  });
});
