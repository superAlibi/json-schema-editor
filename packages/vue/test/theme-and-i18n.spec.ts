import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { defineComponent, h } from "vue";
import { JsonSchemaEditor, provideTranslation, zh } from "../src/index.ts";

describe("Theme overrides & i18n", () => {
  it("applies custom Tailwind/CSS slot classes via :theme prop", () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            name: { type: "string" },
          },
        },
        theme: {
          root: "rounded-2xl shadow-lg",
          header: "bg-indigo-50",
          row: "border-indigo-200",
        },
      },
    });

    expect(wrapper.find("[data-jse-root]").classes()).toContain("rounded-2xl");
    expect(wrapper.find("[data-jse-root]").classes()).toContain("shadow-lg");
    expect(wrapper.find('[data-jse-property="name"]').classes()).toContain("border-indigo-200");
  });

  it("renders Chinese UI strings when provideTranslation(zh) is configured", () => {
    const Host = defineComponent({
      setup() {
        provideTranslation(zh);
        return () =>
          h(JsonSchemaEditor, {
            schema: { type: "object", properties: {} },
          });
      },
    });

    const wrapper = mount(Host);
    expect(wrapper.text()).toContain("JSON Schema 编辑器");
    expect(wrapper.text()).toContain("添加字段");
  });

  it("resolves locale + messages props on JsonSchemaEditor", () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: { type: "object", properties: {} },
        locale: "zh",
        messages: { fieldAddNewButton: "新增属性" },
      },
    });

    expect(wrapper.text()).toContain("JSON Schema 编辑器");
    expect(wrapper.text()).toContain("新增属性");
  });
});
