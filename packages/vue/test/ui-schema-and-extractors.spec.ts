import type { ObjectJSONSchema } from "@jse/core";
import {
  createComponentRegistry,
  defineComponentDefinition,
  mergePropsSchemas,
} from "@jse/ui-schema";
import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { defineComponent, h } from "vue";
import {
  createVueRuntimePropsExtractor,
  JsonSchemaEditor,
  UiSchemaEditor,
  vueComponentMetaToPropsSchema,
} from "../src/index.ts";

describe("RJSF UI layer, UiSchemaEditor, and Vue PropsSchema Extractors", () => {
  const CustomDictKey = defineComponent({
    name: "CustomDictKey",
    props: {
      modelValue: { type: String, required: true },
      path: { type: Array, required: true },
      onUpdate: { type: Function, required: true },
      uiOptions: { type: Object, default: () => ({}) },
      // Extra configurable runtime props for runtime extractor testing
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

  const CustomPillType = defineComponent({
    name: "CustomPillType",
    props: {
      modelValue: { type: String, required: true },
      options: { type: Array, required: true },
      onUpdate: { type: Function, required: true },
    },
    setup(props) {
      return () =>
        h("button", {
          "data-test": "custom-pill-type",
          type: "button",
          onClick: () => (props.onUpdate as (v: string) => void)("integer"),
        });
    },
  });

  it("resolves path-scoped editorUiSchema, registry widgets, and themePreset with zero Vue reactive warnings", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const schema: ObjectJSONSchema = {
      type: "object",
      properties: {
        country: { type: "string" },
      },
    };

    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema,
        showJsonEditor: false,
        registry: {
          widgets: {
            dictKey: CustomDictKey,
            pillType: CustomPillType,
          },
        },
        editorUiSchema: {
          country: {
            "ui:keyWidget": "dictKey",
            "ui:typeWidget": "pillType",
            "ui:options": { prefix: "geo_" },
          },
        },
        themePreset: {
          name: "indigo-test",
          tokens: { "--jse-accent": "#4f46e5" },
          classes: { root: "custom-preset-root" },
        },
      },
    });

    const root = wrapper.find("[data-jse-root]");
    expect(root.classes()).toContain("custom-preset-root");
    expect(root.attributes("style")).toContain("--jse-accent: #4f46e5");

    // Click the property name button to enter rename mode, activating KeyInputField
    const nameBtn = wrapper.find("button[data-jse-property-name]");
    expect(nameBtn.exists()).toBe(true);
    await nameBtn.trigger("click");

    const customKey = wrapper.find("[data-test='custom-dict-key']");
    expect(customKey.exists()).toBe(true);
    expect(customKey.attributes("data-prefix")).toBe("geo_");

    const pillType = wrapper.find("[data-test='custom-pill-type']");
    expect(pillType.exists()).toBe(true);

    // Ensure automatic markRaw prevented Vue's reactive component warning
    const reactiveWarnings = warnSpy.mock.calls.filter((args) =>
      String(args[0]).includes("Vue received a Component that was made a reactive object"),
    );
    expect(reactiveWarnings).toHaveLength(0);
    warnSpy.mockRestore();
  });

  it("renders option forms from propsSchema inside UiSchemaEditor and validates ui:options live", async () => {
    const componentRegistry = createComponentRegistry({
      initial: [
        defineComponentDefinition({
          name: "dictKey",
          kind: "widget",
          slot: "keyInput",
          title: "Dict Key Picker",
          propsSchema: {
            type: "object",
            properties: {
              prefix: { type: "string", minLength: 2, description: "Key prefix" },
              catalogGroup: {
                type: "string",
                oneOf: [
                  { const: "user", title: "user" },
                  { const: "geo", title: "geo" },
                ],
              },
              allowCustom: { type: "boolean" },
            },
            required: ["catalogGroup"],
            additionalProperties: false,
          },
          component: CustomDictKey,
        }),
      ],
    });

    const schema: ObjectJSONSchema = {
      type: "object",
      properties: {
        country: { type: "string" },
      },
    };

    const wrapper = mount(UiSchemaEditor, {
      props: {
        schema,
        uiSchema: {
          "ui:keyWidget": "dictKey",
          "ui:options": { prefix: "a" },
        },
        componentRegistry,
      },
    });

    // Missing required catalogGroup + minLength violation should display Invalid ui:options
    expect(wrapper.text()).toContain("Invalid ui:options");

    // Select a valid catalogGroup oneOf value and update prefix
    const selects = wrapper.findAll("select");
    // Find the catalogGroup select containing "geo"
    const catalogSelect = selects.find((sel) => sel.html().includes("geo"));
    expect(catalogSelect).toBeDefined();
    await catalogSelect?.setValue("geo");

    const emitted = wrapper.emitted("update:uiSchema");
    expect(emitted).toBeTruthy();
    const lastUiSchema = emitted?.[emitted.length - 1]?.[0] as Record<string, unknown>;
    expect((lastUiSchema["ui:options"] as Record<string, unknown>)?.catalogGroup).toBe("geo");
  });

  it("extracts Vue runtime props while skipping context props and callbacks", () => {
    const extractor = createVueRuntimePropsExtractor();
    const result = extractor.extractPropsSchema(CustomDictKey);

    expect(result).not.toBeNull();
    expect(result?.schema.properties?.prefix).toEqual({ type: "string", default: "fld_" });
    expect(result?.schema.properties?.allowCustom).toEqual({ type: "boolean", default: true });
    expect(result?.schema.properties?.maxLength).toEqual({ type: "number" });
    expect(result?.schema.required).toEqual(["maxLength"]);
    // Context props & function props omitted
    expect(result?.schema.properties?.modelValue).toBeUndefined();
    expect(result?.schema.properties?.onUpdate).toBeUndefined();
    expect(result?.schema.properties?.onInternalHook).toBeUndefined();
    expect(
      result?.diagnostics.some(
        (d) => d.propName === "onInternalHook" && d.code === "skipped-function",
      ),
    ).toBe(true);
  });

  it("maps vue-component-meta v3.3.14 PropertyMeta[] to JSON Schema and respects explicit overrides", () => {
    const extracted = vueComponentMetaToPropsSchema(
      [
        {
          name: "catalogGroup",
          type: '"user" | "commerce" | "geo"',
          required: true,
          description: "Dictionary namespace",
          schema: {
            kind: "enum",
            type: '"user" | "commerce" | "geo"',
            schema: [
              { kind: "literal", type: '"user"', schema: '"user"' },
              { kind: "literal", type: '"commerce"', schema: '"commerce"' },
              { kind: "literal", type: '"geo"', schema: '"geo"' },
            ],
          },
        },
        {
          name: "prefix",
          type: "string | undefined",
          default: '"usr_"',
          schema: { kind: "enum", type: "string | undefined", schema: ["undefined", "string"] },
        },
        {
          name: "onSelect",
          type: "(key: string) => void",
          schema: { kind: "event", type: "(key: string) => void" },
        },
        {
          name: "class",
          type: "any",
          global: true,
        },
      ],
      { title: "DictKeySelect" },
    );

    expect(extracted.schema.title).toBe("DictKeySelect");
    expect(extracted.schema.properties?.catalogGroup).toEqual({
      type: "string",
      description: "Dictionary namespace",
      oneOf: [
        { const: "user", title: "user" },
        { const: "commerce", title: "commerce" },
        { const: "geo", title: "geo" },
      ],
    });
    expect(extracted.schema.properties?.prefix).toEqual({
      type: "string",
      default: "usr_",
    });
    expect(extracted.schema.properties?.onSelect).toBeUndefined();
    expect(extracted.schema.properties?.class).toBeUndefined();

    // Explicit propsSchema always overrides extracted constraints
    const merged = mergePropsSchemas(extracted.schema, {
      type: "object",
      properties: {
        prefix: { type: "string", pattern: "^[a-z]+_$" },
      },
    });
    expect(merged.properties?.prefix).toEqual({
      type: "string",
      default: "usr_",
      pattern: "^[a-z]+_$",
    });
  });
});
