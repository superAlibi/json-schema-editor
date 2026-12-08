import type { ObjectJSONSchema } from "@jse/core";
import type { KeyInputContext, OneOfInputContext } from "@jse/ui-schema";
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
              if (props.mode === "rename") {
                props.onCommit?.();
              }
            },
          },
          "Pick user_id",
        ),
        h("span", { "data-existing-count": String(props.existingKeys?.length ?? 0) }),
        h("span", { "data-meta-title": String(props.title ?? "") }),
      ]);
  },
});

const CustomTitlePicker = defineComponent({
  name: "CustomTitlePicker",
  props: [
    "modelValue",
    "path",
    "mode",
    "disabled",
    "placeholder",
    "onUpdate",
    "onCommit",
    "onCancel",
  ],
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
        h("span", { "data-current-oneof-count": String(props.options?.length ?? 0) }),
      ]);
  },
});

describe("Extension points (keyInput, titleInput & oneOfInput)", () => {
  it("falls back to default key, title, description, and oneOf inputs when no custom components are supplied", async () => {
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

    // Click field name to enter inline rename -> should render DefaultKeyInput
    await wrapper.find('[data-jse-property="status"] [data-jse-property-name]').trigger("click");
    await nextTick();
    expect(wrapper.find('[data-jse-role="default-key-input"]').exists()).toBe(true);

    // Click title to enter inline edit -> should render DefaultTitleInput
    await wrapper.find('[data-jse-property="status"] [data-jse-property-title]').trigger("click");
    await nextTick();
    expect(wrapper.find('[data-jse-role="default-title-input"]').exists()).toBe(true);

    // Description lives in the expanded detail form (not the compact row)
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

    // Add a new oneOf value manually
    await wrapper.find('[data-jse-role="default-oneof-value"]').setValue("published");
    await wrapper.find('[data-jse-role="default-oneof-add"]').trigger("click");
    await nextTick();

    const latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect((latest.properties?.status as ObjectJSONSchema).oneOf).toEqual([
      { const: "draft", title: "Draft" },
      { const: "published", title: "published" },
    ]);
  });

  it("injects custom keyInput in both create and rename modes without Vue reactive-component warnings", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            legacy_id: { type: "string" },
          },
        },
        components: {
          keyInput: CustomKeyPicker,
        },
      },
      attachTo: document.body,
    });

    // 1. Inline rename
    await wrapper.find('[data-jse-property="legacy_id"] [data-jse-property-name]').trigger("click");
    await nextTick();
    const renamePicker = wrapper.find('[data-custom-key-picker="rename"]');
    expect(renamePicker.exists()).toBe(true);

    // Custom keyInput auto-hides built-in title/description controls
    expect(wrapper.find('[data-jse-property="legacy_id"] [data-jse-property-title]').exists()).toBe(
      false,
    );
    expect(
      wrapper.find('[data-jse-property="legacy_id"] [data-jse-property-description]').exists(),
    ).toBe(false);

    await renamePicker.find('[data-pick-key="user_id"]').trigger("click");
    await nextTick();

    const renamed = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(renamed.properties?.user_id).toEqual({
      type: "string",
      title: "User ID",
      description: "Unique user identifier",
    });
    expect(renamed.properties?.legacy_id).toBeUndefined();

    // 2. Add field dialog — built-in title/description fields stay hidden
    await wrapper.find("[data-jse-add-field-trigger]").trigger("click");
    await nextTick();
    const createPicker = document.body.querySelector('[data-custom-key-picker="create"]');
    expect(createPicker).not.toBeNull();
    expect(document.body.querySelector("[data-jse-add-field-description]")).toBeNull();

    // Verify markRaw prevented Vue's reactive component warning
    const reactiveComponentWarnings = warnSpy.mock.calls.filter((args) =>
      String(args[0]).includes("Component that was made a reactive object"),
    );
    expect(reactiveComponentWarnings).toHaveLength(0);

    warnSpy.mockRestore();
    wrapper.unmount();
  });

  it("imports 25 oneOf options in a single atomic store update via custom oneOfInput", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            country: { type: "string", oneOf: [] },
          },
        },
        components: {
          oneOfInput: CustomBatchOneOfImporter,
        },
      },
    });

    await wrapper.find('[data-jse-property="country"] [data-jse-expand-toggle]').trigger("click");
    await nextTick();

    const importer = wrapper.find('[data-custom-oneof-importer="string"]');
    expect(importer.exists()).toBe(true);

    const beforeCount = wrapper.emitted("update:schema")?.length ?? 0;
    await importer.find("[data-batch-import-25]").trigger("click");
    await nextTick();

    const emitted = wrapper.emitted("update:schema") ?? [];
    expect(emitted.length - beforeCount).toBe(1);

    const latest = emitted.at(-1)?.[0] as ObjectJSONSchema;
    const countryOneOf = (latest.properties?.country as ObjectJSONSchema).oneOf;
    expect(countryOneOf).toHaveLength(25);
    expect(countryOneOf?.[0]).toEqual({ const: "CODE_1", title: "Code 1" });
    expect(countryOneOf?.[24]).toEqual({ const: "CODE_25", title: "Code 25" });

    const reactiveWarnings = warnSpy.mock.calls.filter((args) =>
      String(args[0]).includes("Component that was made a reactive object"),
    );
    expect(reactiveWarnings).toHaveLength(0);

    warnSpy.mockRestore();
  });

  it("injects custom titleInput and updates schema.title", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            nickname: { type: "string" },
          },
        },
        components: {
          titleInput: CustomTitlePicker,
        },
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

  it("prefers scoped slots #key-input and #oneof-input over default fallbacks", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            role: { type: "string", oneOf: [{ const: "user", title: "User" }] },
          },
        },
      },
      slots: {
        "key-input": (ctx: KeyInputContext) =>
          h("input", {
            "data-slot-key-input": ctx.mode,
            value: ctx.modelValue,
          }),
        "oneof-input": (ctx: OneOfInputContext) =>
          h(
            "button",
            {
              type: "button",
              "data-slot-oneof-btn": "true",
              onClick: () =>
                ctx.onUpdate([
                  { const: "admin", title: "Administrator" },
                  { const: "editor", title: "Editor" },
                ]),
            },
            "Apply slot oneOf",
          ),
      },
    });

    await wrapper.find('[data-jse-property="role"] [data-jse-property-name]').trigger("click");
    await nextTick();
    expect(wrapper.find('[data-slot-key-input="rename"]').exists()).toBe(true);

    await wrapper.find('[data-jse-property="role"] [data-jse-expand-toggle]').trigger("click");
    await nextTick();
    await wrapper.find("[data-slot-oneof-btn]").trigger("click");
    await nextTick();

    const latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect((latest.properties?.role as ObjectJSONSchema).oneOf).toEqual([
      { const: "admin", title: "Administrator" },
      { const: "editor", title: "Editor" },
    ]);
  });
});
