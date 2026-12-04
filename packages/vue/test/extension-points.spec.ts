import type { ObjectJSONSchema } from "@jse/core";
import type { EnumInputContext, KeyInputContext } from "@jse/ui-schema";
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
    "onUpdate",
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
              props.onUpdate("user_id");
              if (props.mode === "rename") {
                props.onCommit?.();
              }
            },
          },
          "Pick user_id",
        ),
        h("span", { "data-existing-count": String(props.existingKeys?.length ?? 0) }),
      ]);
  },
});

const CustomBatchEnumImporter = defineComponent({
  name: "CustomBatchEnumImporter",
  props: ["values", "valueType", "path", "schema", "readOnly", "onUpdate"],
  setup(props) {
    return () =>
      h("div", { "data-custom-enum-importer": props.valueType }, [
        h(
          "button",
          {
            type: "button",
            "data-batch-import-25": "true",
            onClick: () => {
              const items = Array.from({ length: 25 }, (_, i) => `CODE_${i + 1}`);
              props.onUpdate(items);
            },
          },
          "Import 25 items",
        ),
        h("span", { "data-current-enum-count": String(props.values?.length ?? 0) }),
      ]);
  },
});

describe("Extension points (keyInput & enumInput)", () => {
  it("falls back to default key and enum inputs when no custom components are supplied", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            status: { type: "string", enum: ["draft"] },
          },
        },
      },
    });

    // Click field name to enter inline rename -> should render DefaultKeyInput
    await wrapper.find('[data-jse-property="status"] [data-jse-property-name]').trigger("click");
    await nextTick();
    expect(wrapper.find('[data-jse-role="default-key-input"]').exists()).toBe(true);

    // Expand enum property -> should render DefaultEnumInput
    await wrapper.find('[data-jse-property="status"] [data-jse-expand-toggle]').trigger("click");
    await nextTick();
    expect(wrapper.find('[data-jse-role="default-enum-input"]').exists()).toBe(true);

    // Add a new enum value manually
    await wrapper.find('[data-jse-role="default-enum-text"]').setValue("published");
    await wrapper.find('[data-jse-role="default-enum-add"]').trigger("click");
    await nextTick();

    const latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect((latest.properties?.status as ObjectJSONSchema).enum).toEqual(["draft", "published"]);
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

    await renamePicker.find('[data-pick-key="user_id"]').trigger("click");
    await nextTick();

    const renamed = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(renamed.properties?.user_id).toEqual({ type: "string" });
    expect(renamed.properties?.legacy_id).toBeUndefined();

    // 2. Add field dialog
    await wrapper.find("[data-jse-add-field-trigger]").trigger("click");
    await nextTick();
    const createPicker = document.body.querySelector('[data-custom-key-picker="create"]');
    expect(createPicker).not.toBeNull();

    // Verify markRaw prevented Vue's reactive component warning
    const reactiveComponentWarnings = warnSpy.mock.calls.filter((args) =>
      String(args[0]).includes("Component that was made a reactive object"),
    );
    expect(reactiveComponentWarnings).toHaveLength(0);

    warnSpy.mockRestore();
    wrapper.unmount();
  });

  it("imports 25 enum values in a single atomic store update via custom enumInput", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            country: { type: "string", enum: [] },
          },
        },
        components: {
          enumInput: CustomBatchEnumImporter,
        },
      },
    });

    await wrapper.find('[data-jse-property="country"] [data-jse-expand-toggle]').trigger("click");
    await nextTick();

    const importer = wrapper.find('[data-custom-enum-importer="string"]');
    expect(importer.exists()).toBe(true);

    const beforeCount = wrapper.emitted("update:schema")?.length ?? 0;
    await importer.find("[data-batch-import-25]").trigger("click");
    await nextTick();

    const emitted = wrapper.emitted("update:schema") ?? [];
    expect(emitted.length - beforeCount).toBe(1);

    const latest = emitted.at(-1)?.[0] as ObjectJSONSchema;
    const countryEnum = (latest.properties?.country as ObjectJSONSchema).enum;
    expect(countryEnum).toHaveLength(25);
    expect(countryEnum?.[0]).toBe("CODE_1");
    expect(countryEnum?.[24]).toBe("CODE_25");

    const reactiveWarnings = warnSpy.mock.calls.filter((args) =>
      String(args[0]).includes("Component that was made a reactive object"),
    );
    expect(reactiveWarnings).toHaveLength(0);

    warnSpy.mockRestore();
  });

  it("prefers scoped slots #key-input and #enum-input over default fallbacks", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            role: { type: "string", enum: ["user"] },
          },
        },
      },
      slots: {
        "key-input": (ctx: KeyInputContext) =>
          h("input", {
            "data-slot-key-input": ctx.mode,
            value: ctx.modelValue,
          }),
        "enum-input": (ctx: EnumInputContext) =>
          h(
            "button",
            {
              type: "button",
              "data-slot-enum-btn": "true",
              onClick: () => ctx.onUpdate(["admin", "editor"]),
            },
            "Apply slot enum",
          ),
      },
    });

    await wrapper.find('[data-jse-property="role"] [data-jse-property-name]').trigger("click");
    await nextTick();
    expect(wrapper.find('[data-slot-key-input="rename"]').exists()).toBe(true);

    await wrapper.find('[data-jse-property="role"] [data-jse-expand-toggle]').trigger("click");
    await nextTick();
    await wrapper.find("[data-slot-enum-btn]").trigger("click");
    await nextTick();

    const latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect((latest.properties?.role as ObjectJSONSchema).enum).toEqual(["admin", "editor"]);
  });
});
