import { defineRendererEntry, isSlot, rankWith } from "@jse/ui-schema";
import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick } from "vue";
import { JsonSchemaEditor } from "../src/index.ts";

describe("Renderer UI layer (path ui + custom keyInput)", () => {
  const CustomDictKey = defineComponent({
    name: "CustomDictKey",
    props: {
      modelValue: { type: String, required: true },
      path: { type: Array, required: true },
      onUpdate: { type: Function, required: true },
      uiOptions: { type: Object, default: () => ({}) },
      prefix: { type: String, default: "fld_" },
      allowCustom: { type: Boolean, default: true },
      maxLength: { type: Number, required: true },
    },
    setup(props) {
      return () =>
        h("div", {
          "data-test": "custom-dict-key",
          "data-prefix": String((props.uiOptions as Record<string, unknown>)?.prefix ?? ""),
        });
    },
  });

  it("dispatches path ui:renderer and theme renderers without Vue reactive warnings", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: { country: { type: "string" } },
        },
        showJsonEditor: false,
        renderers: [
          defineRendererEntry({
            name: "dictKey",
            renderer: CustomDictKey,
            tester: rankWith(5, isSlot("keyInput")),
          }),
        ],
        editorUiSchema: {
          country: {
            "ui:renderer": "dictKey",
            "ui:options": { prefix: "ctry_" },
          },
        },
      },
    });

    await wrapper.find('[data-jse-property="country"] [data-jse-property-name]').trigger("click");
    await nextTick();
    expect(wrapper.find('[data-test="custom-dict-key"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="custom-dict-key"]').attributes("data-prefix")).toBe("ctry_");

    const reactiveWarnings = warnSpy.mock.calls.filter((args) =>
      String(args[0]).includes("Component that was made a reactive object"),
    );
    expect(reactiveWarnings).toHaveLength(0);
    warnSpy.mockRestore();
  });
});
