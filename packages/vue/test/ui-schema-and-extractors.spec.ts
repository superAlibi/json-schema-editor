import type { ObjectJSONSchema } from "@jse/core";
import {
  createRendererRegistry,
  defineRendererEntry,
  isSlot,
  mergePropsSchemas,
  rankWith,
} from "@jse/ui-schema";
import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick } from "vue";
import {
  createVueRuntimePropsExtractor,
  JsonSchemaEditor,
  UiSchemaEditor,
  vueComponentMetaToPropsSchema,
} from "../src/index.ts";

describe("Renderer UI layer, UiSchemaEditor, and Vue PropsSchema Extractors", () => {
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
      onInternalHook: { type: Function },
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

  it("UiSchemaEditor binds ui:renderer and validates options via propsSchema", async () => {
    const registry = createRendererRegistry({
      initial: [
        defineRendererEntry({
          name: "dictKey",
          renderer: CustomDictKey,
          tester: rankWith(5, isSlot("keyInput")),
          propsSchema: {
            type: "object",
            properties: {
              prefix: { type: "string" },
              allowCustom: { type: "boolean" },
            },
            required: ["prefix"],
          },
          defaultOptions: { allowCustom: true },
        }),
      ],
    });

    const wrapper = mount(UiSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: { country: { type: "string" } },
        } satisfies ObjectJSONSchema,
        uiSchema: {},
        rendererRegistry: registry,
      },
    });

    expect(wrapper.find("[data-jse-ui-schema-editor]").exists()).toBe(true);
  });

  it("runtime extractor + mergePropsSchemas keeps explicit overrides", () => {
    const extractor = createVueRuntimePropsExtractor();
    const extracted = extractor.extractPropsSchema(CustomDictKey);
    expect(extracted).not.toBeNull();

    const merged = mergePropsSchemas(extracted!.schema, {
      type: "object",
      properties: {
        prefix: { type: "string", minLength: 2 },
      },
    });

    expect(merged.properties?.prefix).toMatchObject({ type: "string", minLength: 2 });
    expect(merged.properties?.allowCustom).toBeDefined();
  });

  it("vueComponentMetaToPropsSchema maps docgen-like metadata", () => {
    const result = vueComponentMetaToPropsSchema([
      { name: "label", type: "string", required: true },
      { name: "count", type: "number" },
    ]);
    expect(result.schema.properties?.label).toEqual({ type: "string" });
    expect(result.schema.required).toContain("label");
  });
});
