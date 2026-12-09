import type { ObjectJSONSchema } from "@jse/core";
import { defineRendererEntry, fieldTypeIs, isSlot, rankWith } from "@jse/ui-schema";
import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick } from "vue";
import { JsonSchemaEditor } from "../src/index.ts";

const CustomKeyPicker = defineComponent({
  name: "CustomKeyPicker",
  props: [
    "modelValue",
    "path",
    "mode",
    "existingKeys",
    "disabled",
    "placeholder",
    "title",
    "description",
    "onUpdate",
    "onUpdateMeta",
    "onCommit",
    "onCancel",
  ],
  setup(props) {
    return () =>
      h("div", { "data-custom-key-picker": props.mode }, [
        h(
          "button",
          {
            type: "button",
            "data-pick-key": "user_id",
            onClick: () => {
              props.onUpdateMeta?.({
                title: "User ID",
                description: "Unique user identifier",
              });
              props.onUpdate("user_id");
              if (props.mode === "rename") props.onCommit?.();
            },
          },
          "Pick user_id",
        ),
      ]);
  },
});

const CustomTitlePicker = defineComponent({
  name: "CustomTitlePicker",
  props: ["modelValue", "path", "mode", "onUpdate", "onCommit"],
  setup(props) {
    return () =>
      h("div", { "data-custom-title-picker": props.mode }, [
        h(
          "button",
          {
            type: "button",
            "data-pick-title": "Display Name",
            onClick: () => {
              props.onUpdate("Display Name");
              props.onCommit?.();
            },
          },
          "Pick title",
        ),
      ]);
  },
});

const CustomBatchOneOfImporter = defineComponent({
  name: "CustomBatchOneOfImporter",
  props: ["options", "valueType", "path", "schema", "readOnly", "onUpdate"],
  setup(props) {
    return () =>
      h("div", { "data-custom-oneof-importer": props.valueType }, [
        h(
          "button",
          {
            type: "button",
            "data-batch-import-25": "true",
            onClick: () => {
              const items = Array.from({ length: 25 }, (_, i) => ({
                const: `CODE_${i + 1}`,
                title: `Code ${i + 1}`,
              }));
              props.onUpdate(items);
            },
          },
          "Import 25 items",
        ),
      ]);
  },
});

describe("Renderer registry extension points", () => {
  it("uses default renderers for key/title/oneOf and edits description in expanded body", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            status: {
              type: "string",
              title: "Status",
              description: "Workflow state",
              oneOf: [{ const: "draft", title: "Draft" }],
            },
          },
        },
      },
    });

    await wrapper.find('[data-jse-property="status"] [data-jse-property-name]').trigger("click");
    await nextTick();
    expect(wrapper.find('[data-jse-role="default-key-input"]').exists()).toBe(true);

    await wrapper.find('[data-jse-property="status"] [data-jse-property-title]').trigger("click");
    await nextTick();
    expect(wrapper.find('[data-jse-role="default-title-input"]').exists()).toBe(true);

    expect(
      wrapper.find('[data-jse-property="status"] [data-jse-property-description]').exists(),
    ).toBe(false);

    await wrapper.find('[data-jse-property="status"] [data-jse-expand-toggle]').trigger("click");
    await nextTick();
    const descInput = wrapper.find(
      '[data-jse-property="status"] [data-jse-property-description-input]',
    );
    expect(descInput.exists()).toBe(true);
    await descInput.setValue("Updated workflow state");
    await descInput.trigger("blur");
    await nextTick();

    const afterDesc = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect((afterDesc.properties?.status as ObjectJSONSchema).description).toBe(
      "Updated workflow state",
    );
    expect(wrapper.find('[data-jse-role="default-oneof-input"]').exists()).toBe(true);
  });

  it("custom key renderer outranks default and owns title/description via onUpdateMeta", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            legacy_id: { type: "string" },
          },
        },
        renderers: [
          defineRendererEntry({
            name: "customKey",
            renderer: CustomKeyPicker,
            tester: rankWith(5, isSlot("keyInput")),
          }),
        ],
      },
      attachTo: document.body,
    });

    expect(wrapper.find('[data-jse-property="legacy_id"] [data-jse-property-title]').exists()).toBe(
      false,
    );

    await wrapper.find('[data-jse-property="legacy_id"] [data-jse-property-name]').trigger("click");
    await nextTick();
    expect(wrapper.find('[data-custom-key-picker="rename"]').exists()).toBe(true);

    await wrapper.find('[data-pick-key="user_id"]').trigger("click");
    await nextTick();

    const renamed = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(renamed.properties?.user_id).toEqual({
      type: "string",
      title: "User ID",
      description: "Unique user identifier",
    });

    warnSpy.mockRestore();
    wrapper.unmount();
  });

  it("imports 25 oneOf options via custom oneOf renderer", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            country: { type: "string", oneOf: [] },
          },
        },
        renderers: [
          defineRendererEntry({
            name: "batchOneOf",
            renderer: CustomBatchOneOfImporter,
            tester: rankWith(5, isSlot("oneOfInput")),
          }),
        ],
      },
    });

    await wrapper.find('[data-jse-property="country"] [data-jse-expand-toggle]').trigger("click");
    await nextTick();
    await wrapper.find("[data-batch-import-25]").trigger("click");
    await nextTick();

    const latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect((latest.properties?.country as ObjectJSONSchema).oneOf).toHaveLength(25);
  });

  it("slot-scoped oneOf importer does not replace typeSelector or show undefined chips", async () => {
    const DictOneOfViaSlot = defineComponent({
      name: "DictOneOfViaSlot",
      props: ["options", "valueType", "path", "schema", "readOnly", "uiOptions", "onUpdate"],
      setup(props) {
        return () =>
          h("div", { "data-dict-oneof-via-slot": String(props.uiOptions?.preset ?? "") }, [
            ...(Array.isArray(props.options)
              ? props.options.map((opt: { const?: unknown; title?: string }, index: number) =>
                  h(
                    "span",
                    { "data-oneof-chip": String(index) },
                    typeof opt === "object" && opt && "title" in opt
                      ? String(opt.title)
                      : `bad:${String(opt)}`,
                  ),
                )
              : []),
          ]);
      },
    });

    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            country: {
              type: "string",
              oneOf: [
                { const: "CN", title: "China" },
                { const: "US", title: "United States" },
              ],
            },
          },
        },
        renderers: [
          defineRendererEntry({
            name: "dictOneOf",
            renderer: DictOneOfViaSlot,
            tester: rankWith(5, isSlot("oneOfInput")),
            defaultOptions: { preset: "countries" },
          }),
        ],
      },
    });

    const card = wrapper.find('[data-jse-property="country"]');
    // typeSelector stays the default dropdown (not replaced by dictOneOf)
    expect(card.find("[data-jse-type-trigger]").exists()).toBe(true);
    expect(card.find("[data-dict-oneof-via-slot]").exists()).toBe(false);

    await card.find("[data-jse-expand-toggle]").trigger("click");
    await nextTick();

    expect(card.find('[data-dict-oneof-via-slot="countries"]').exists()).toBe(true);
    expect(card.text()).toContain("China");
    expect(card.text()).toContain("United States");
    expect(card.text()).not.toMatch(/bad:/);
    expect(card.text()).not.toMatch(/undefined/);
  });

  it("custom title renderer updates schema.title", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            nickname: { type: "string" },
          },
        },
        renderers: [
          defineRendererEntry({
            name: "customTitle",
            renderer: CustomTitlePicker,
            tester: rankWith(5, isSlot("titleInput")),
          }),
        ],
        hidePropertyMeta: false,
      },
    });

    await wrapper.find('[data-jse-property="nickname"] [data-jse-property-title]').trigger("click");
    await nextTick();
    expect(wrapper.find('[data-custom-title-picker="edit"]').exists()).toBe(true);
    await wrapper.find('[data-pick-title="Display Name"]').trigger("click");
    await nextTick();

    const latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect((latest.properties?.nickname as ObjectJSONSchema).title).toBe("Display Name");
  });

  it("custom typePanel replaces string expansion panel", async () => {
    const CustomStringPanel = defineComponent({
      name: "CustomStringPanel",
      props: ["schema", "path", "readOnly", "uiOptions"],
      emits: ["change"],
      setup(props) {
        return () =>
          h(
            "div",
            {
              "data-custom-string-panel": String(props.uiOptions?.tag ?? ""),
            },
            "custom string panel",
          );
      },
    });

    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            title: { type: "string", minLength: 1 },
          },
        },
        renderers: [
          defineRendererEntry({
            name: "customStringPanel",
            renderer: CustomStringPanel,
            tester: rankWith(5, isSlot("typePanel"), fieldTypeIs("string")),
            defaultOptions: { tag: "demo" },
          }),
        ],
      },
    });

    await wrapper.find('[data-jse-property="title"] [data-jse-expand-toggle]').trigger("click");
    await nextTick();

    expect(wrapper.find('[data-custom-string-panel="demo"]').exists()).toBe(true);
    expect(wrapper.find('[data-jse-type-panel][data-jse-renderer="customStringPanel"]').exists()).toBe(
      true,
    );
  });

  it("custom typeSelector + unsupported type hides expand panel", async () => {
    const NarrowTypeSelector = defineComponent({
      name: "NarrowTypeSelector",
      props: ["modelValue", "options", "onUpdate", "readOnly"],
      setup(props) {
        return () =>
          h(
            "div",
            { "data-narrow-type-selector": props.modelValue },
            (props.options as string[]).join(","),
          );
      },
    });

    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            ok: { type: "string" },
            legacy: { type: "boolean" },
          },
        },
        disabledFieldTypes: ["boolean", "null", "object", "array", "oneOf", "anyOf", "allOf", "ref"],
        renderers: [
          defineRendererEntry({
            name: "narrowType",
            renderer: NarrowTypeSelector,
            tester: rankWith(5, isSlot("typeSelector")),
          }),
        ],
        hidePropertyMeta: true,
      },
    });

    const okCard = wrapper.find('[data-jse-property="ok"]');
    const legacyCard = wrapper.find('[data-jse-property="legacy"]');

    expect(okCard.find("[data-jse-expand-toggle]").exists()).toBe(true);
    expect(legacyCard.find("[data-jse-expand-toggle]").exists()).toBe(false);
    expect(legacyCard.find("[data-jse-type-panel]").exists()).toBe(false);
    expect(legacyCard.text()).not.toMatch(/\bnull\b/);
  });

  it("unknown type without typePanel renders no blank placeholder", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            empty: { type: "null" },
          },
        },
        hidePropertyMeta: true,
      },
    });

    const card = wrapper.find('[data-jse-property="empty"]');
    // null has no default typePanel → no expand when meta is hidden
    expect(card.find("[data-jse-expand-toggle]").exists()).toBe(false);
    expect(card.find("[data-jse-type-panel]").exists()).toBe(false);
    // Former blank placeholder was an italic "null" node inside the body — must stay gone.
    expect(card.find(".jse-property-body").exists()).toBe(false);
  });
});
