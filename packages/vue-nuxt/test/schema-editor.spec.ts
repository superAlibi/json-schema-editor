import type { JSONSchema, ObjectJSONSchema } from "@jse-editor/core";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import {
  JsonSchemaEditor,
  JsonSchemaPreview,
  SchemaVisualEditor,
} from "../src/index.ts";

describe("JsonSchemaEditor & SchemaVisualEditor", () => {
  it("exports JsonSchemaPreview as a standalone package component", async () => {
    const wrapper = mount(JsonSchemaPreview, {
      props: {
        schema: { type: "object", properties: { a: { type: "string" } } },
        readOnly: true,
      },
      attachTo: document.body,
    });
    await nextTick();

    expect(wrapper.find(".jse-json-panel").exists()).toBe(true);
    expect(wrapper.find(".cm-editor").exists()).toBe(true);
    expect(wrapper.find(".cm-lineNumbers").exists()).toBe(true);
    wrapper.unmount();
  });

  it("renders existing properties and emits update:schema when toggling required or deleting", async () => {
    const initial: ObjectJSONSchema = {
      type: "object",
      properties: {
        username: { type: "string", description: "Login name" },
        age: { type: "integer" },
      },
      required: ["username"],
    };

    const wrapper = mount(JsonSchemaEditor, {
      props: { schema: initial },
    });

    expect(wrapper.find('[data-jse-property="username"]').exists()).toBe(true);
    expect(wrapper.find('[data-jse-property="age"]').exists()).toBe(true);

    // Toggle required on age
    const ageCard = wrapper.find('[data-jse-property="age"]');
    await ageCard.find("[data-jse-required-toggle]").trigger("click");
    await nextTick();

    const emitted = wrapper.emitted("update:schema");
    expect(emitted).toBeTruthy();
    const latest = emitted?.[emitted.length - 1]?.[0] as ObjectJSONSchema;
    expect(latest.required).toEqual(["username", "age"]);

    // Delete age
    await wrapper.find('[data-jse-property="age"] [data-jse-delete-property]').trigger("click");
    await nextTick();

    const afterDelete = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(afterDelete.properties?.age).toBeUndefined();
    expect(afterDelete.required).toEqual(["username"]);
  });

  it("supports adding a field via AddFieldButton dialog with default fallback", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: { type: "object", properties: {} },
      },
      attachTo: document.body,
    });

    await wrapper.find("[data-jse-add-field-trigger]").trigger("click");
    await nextTick();

    const keyInput = document.body.querySelector<HTMLInputElement>(
      '[data-jse-role="default-key-input"]',
    );
    expect(keyInput).not.toBeNull();
    if (keyInput) {
      keyInput.value = "email";
      keyInput.dispatchEvent(new Event("input"));
    }
    await nextTick();

    const confirmBtn = document.body.querySelector<HTMLButtonElement>(
      "[data-jse-add-field-confirm]",
    );
    expect(confirmBtn).not.toBeNull();
    confirmBtn?.click();
    await nextTick();

    const latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(latest.properties?.email).toEqual({ type: "string" });

    wrapper.unmount();
  });

  it("syncs edits from the built-in JSON source panel back to the visual editor", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: { type: "object", properties: {} },
        showJsonEditor: true,
      },
      attachTo: document.body,
    });
    await nextTick();

    const host = wrapper.find("[data-jse-json-textarea]").element as HTMLElement;
    const editorEl = host.querySelector(".cm-editor");
    expect(editorEl).toBeTruthy();
    const { EditorView } = await import("@codemirror/view");
    const view = EditorView.findFromDOM(editorEl as HTMLElement);
    expect(view).toBeTruthy();

    const nextSchema: JSONSchema = {
      type: "object",
      properties: {
        title: { type: "string" },
      },
      required: ["title"],
    };

    view!.dispatch({
      changes: {
        from: 0,
        to: view!.state.doc.length,
        insert: JSON.stringify(nextSchema, null, 2),
      },
    });
    await nextTick();

    expect(wrapper.find('[data-jse-property="title"]').exists()).toBe(true);
    const emitted = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(emitted.properties?.title).toEqual({ type: "string" });
    wrapper.unmount();
  });

  it("allows SchemaVisualEditor to work standalone with :schema and @update:schema", async () => {
    const wrapper = mount(SchemaVisualEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            active: { type: "boolean" },
          },
        },
      },
    });

    expect(wrapper.find('[data-jse-property="active"]').exists()).toBe(true);
    await wrapper.find('[data-jse-property="active"] [data-jse-required-toggle]').trigger("click");
    await nextTick();

    const emitted = wrapper.emitted("update:schema");
    expect(emitted?.length).toBe(1);
    expect((emitted?.[0]?.[0] as ObjectJSONSchema).required).toEqual(["active"]);
  });

  it("merges shell title into the left visual toolbar and leaves JSON toolbar alone", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: { type: "object", properties: { a: { type: "string" } } },
        showJsonEditor: true,
      },
    });
    await nextTick();

    expect(wrapper.find("[data-jse-visual-toolbar] [data-jse-shell-title]").exists()).toBe(true);
    expect(wrapper.find("[data-jse-visual-toolbar] [data-jse-root-type-select]").exists()).toBe(
      true,
    );
    // No second full-width shell toolbar above the split.
    expect(wrapper.findAll("[data-jse-root] > .jse-toolbar").length).toBe(0);
    expect(wrapper.find(".jse-json-panel .jse-toolbar").exists()).toBe(true);
    wrapper.unmount();
  });

  it("allows customizing the visual toolbar via slots and toolbarActions", async () => {
    let addFieldCalls = 0;
    let changeGroupType: string | undefined;
    let fullscreenCalls = 0;

    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: { type: "object", properties: { a: { type: "string" } } },
        showJsonEditor: false,
        showFullscreen: true,
        toolbarActions: {
          addField: () => {
            addFieldCalls += 1;
          },
          changeGroup: (type) => {
            changeGroupType = type;
          },
          toggleFullscreen: () => {
            fullscreenCalls += 1;
          },
        },
      },
      slots: {
        "toolbar-end": `<button type="button" data-jse-toolbar-extra>extra</button>`,
      },
    });
    await nextTick();

    expect(wrapper.find("[data-jse-toolbar-extra]").exists()).toBe(true);
    expect(wrapper.find("[data-jse-add-field-trigger]").exists()).toBe(true);

    await wrapper.find("[data-jse-add-field-trigger]").trigger("click");
    expect(addFieldCalls).toBe(1);

    await wrapper.find("[data-jse-fullscreen-toggle]").trigger("click");
    expect(fullscreenCalls).toBe(1);

    await wrapper.find("[data-jse-root-type-select] [data-jse-type-trigger]").trigger("click");
    await nextTick();
    await wrapper.find('[data-jse-type-option="array"]').trigger("click");
    await nextTick();
    expect(changeGroupType).toBe("array");
    // Override replaces built-in setRootType — property list stays.
    expect(wrapper.find('[data-jse-property="a"]').exists()).toBe(true);
    wrapper.unmount();
  });

  it("switches root type from the visual toolbar type selector", async () => {
    const wrapper = mount(SchemaVisualEditor, {
      props: {
        schema: { type: "object", properties: { a: { type: "string" } } },
      },
      attachTo: document.body,
    });
    await nextTick();

    expect(wrapper.find("[data-jse-root-type-select]").exists()).toBe(true);
    expect(wrapper.find('[data-jse-property="a"]').exists()).toBe(true);

    await wrapper.find("[data-jse-root-type-select] [data-jse-type-trigger]").trigger("click");
    await nextTick();
    await wrapper.find('[data-jse-type-option="array"]').trigger("click");
    await nextTick();

    const latest = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(latest?.type).toBe("array");
    expect(wrapper.emitted("update:rootType")?.at(-1)?.[0]).toBe("array");
    expect(wrapper.find("[data-jse-root-type-editor]").exists()).toBe(true);
    wrapper.unmount();
  });

  it("applies controlled rootType and emits update:rootType / non-object root panel", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: { type: "object", properties: { a: { type: "string" } } },
        rootType: "array",
        showJsonEditor: false,
      },
    });
    await nextTick();

    expect(wrapper.find("[data-jse-root-type-editor]").exists()).toBe(true);
    expect(wrapper.find('[data-jse-property="a"]').exists()).toBe(false);

    const schemaEmits = wrapper.emitted("update:schema");
    const rootTypeEmits = wrapper.emitted("update:rootType");
    expect(schemaEmits?.length).toBeGreaterThan(0);
    expect(rootTypeEmits?.at(-1)?.[0]).toBe("array");
    expect(schemaEmits?.at(-1)?.[0]).toEqual({
      type: "array",
      items: { type: "string" },
    });

    await wrapper.setProps({ rootType: "string" });
    await nextTick();
    expect(wrapper.emitted("update:rootType")?.at(-1)?.[0]).toBe("string");
    expect(wrapper.emitted("update:schema")?.at(-1)?.[0]).toEqual({ type: "string" });
    wrapper.unmount();
  });

  it("seeds root title/description from props and keeps the editable root meta panel", async () => {
    const wrapper = mount(SchemaVisualEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            id: { type: "string" },
          },
        },
        title: "User",
        description: "Profile payload",
      },
    });
    await nextTick();

    expect(wrapper.find("[data-jse-root-meta]").exists()).toBe(true);
    expect(wrapper.find("[data-jse-root-title]").text()).toBe("User");
    expect(
      (wrapper.find("[data-jse-root-description-input]").element as HTMLInputElement).value,
    ).toBe("Profile payload");

    const seeded = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(seeded).toMatchObject({
      type: "object",
      title: "User",
      description: "Profile payload",
    });

    await wrapper.find("[data-jse-root-title]").trigger("click");
    await nextTick();
    const titleInput = wrapper.find('[data-jse-role="default-title-input"]');
    expect(titleInput.exists()).toBe(true);
    await titleInput.setValue("Account");
    await titleInput.trigger("keydown", { key: "Enter" });
    await nextTick();

    const afterTitle = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(afterTitle.title).toBe("Account");
    expect(afterTitle.description).toBe("Profile payload");

    const desc = wrapper.find("[data-jse-root-description-input]");
    await desc.setValue("Account document");
    await desc.trigger("blur");
    await nextTick();

    const afterDesc = wrapper.emitted("update:schema")?.at(-1)?.[0] as ObjectJSONSchema;
    expect(afterDesc.title).toBe("Account");
    expect(afterDesc.description).toBe("Account document");
    wrapper.unmount();
  });

  it("hides root title/description when hidePropertyMeta is true", async () => {
    const wrapper = mount(SchemaVisualEditor, {
      props: {
        schema: {
          type: "object",
          title: "Hidden",
          description: "Nope",
          properties: {},
        },
        hidePropertyMeta: true,
      },
    });
    await nextTick();
    expect(wrapper.find("[data-jse-root-meta]").exists()).toBe(false);
    wrapper.unmount();
  });

  it("shows the empty-fields toolbar hint only when the schema has no properties", async () => {
    const empty = mount(SchemaVisualEditor, {
      props: { schema: { type: "object", properties: {} } },
    });
    expect(empty.find(".jse-toolbar .jse-muted").exists()).toBe(true);
    expect(empty.find(".jse-empty").exists()).toBe(true);
    empty.unmount();

    const populated = mount(SchemaVisualEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            prefix: { type: "string" },
            catalogGroup: { type: "string" },
          },
        },
      },
    });
    expect(populated.find(".jse-toolbar .jse-muted").exists()).toBe(false);
    expect(populated.find(".jse-empty").exists()).toBe(false);
    expect(populated.find('[data-jse-property="prefix"]').exists()).toBe(true);
    populated.unmount();
  });
});
