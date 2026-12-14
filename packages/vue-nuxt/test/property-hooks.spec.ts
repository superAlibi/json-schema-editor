import { LABEL_CHILD_SLOTS } from "@jse-editor/ui-schema";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import {
  createDefaultEditorRenderers,
  createVueSchemaStore,
  JsonSchemaEditor,
  provideEditorRenderers,
  providePropertyExpandState,
  provideSchemaStore,
  SchemaVisualEditor,
  usePropertyExpanded,
  usePropertyNode,
  useSchemaAtPath,
} from "../src/index.ts";

describe("property path hooks", () => {
  it("LABEL_CHILD_SLOTS includes expandSymbol", () => {
    expect(LABEL_CHILD_SLOTS).toContain("expandSymbol");
  });

  it("useSchemaAtPath / usePropertyNode / usePropertyExpanded share editor provide", async () => {
    const Probe = defineComponent({
      name: "Probe",
      setup() {
        const path = ref(["email"]);
        const schemaAt = useSchemaAtPath(path);
        const node = usePropertyNode(path);
        const { expanded, toggle } = usePropertyExpanded(path);
        return () =>
          h("aside", { "data-probe": "" }, [
            h(
              "pre",
              { "data-probe-schema": "" },
              JSON.stringify(
                schemaAt.value && typeof schemaAt.value === "object" && "format" in schemaAt.value
                  ? schemaAt.value.format
                  : null,
              ),
            ),
            h("span", { "data-probe-type": "" }, String(node.value.fieldType)),
            h("span", { "data-probe-expanded": "" }, expanded.value ? "1" : "0"),
            h(
              "button",
              { type: "button", "data-probe-toggle": "", onClick: () => toggle() },
              "toggle",
            ),
          ]);
      },
    });

    const Host = defineComponent({
      name: "Host",
      setup() {
        const store = createVueSchemaStore({
          type: "object",
          properties: {
            email: { type: "string", format: "email" },
          },
        });
        provideSchemaStore(store);
        providePropertyExpandState();
        provideEditorRenderers({
          defaultRenderers: () => createDefaultEditorRenderers(),
        });
        return () =>
          h("div", [
            h(SchemaVisualEditor),
            h(Probe),
          ]);
      },
    });

    const wrapper = mount(Host);
    expect(wrapper.find("[data-probe-schema]").text()).toBe('"email"');
    expect(wrapper.find("[data-probe-type]").text()).toBe("string");
    expect(wrapper.find("[data-probe-expanded]").text()).toBe("0");

    await wrapper.find("[data-probe-toggle]").trigger("click");
    await nextTick();
    expect(wrapper.find("[data-probe-expanded]").text()).toBe("1");
    expect(wrapper.find('[data-jse-property="email"] .jse-property-body').exists()).toBe(true);
  });

  it("JsonSchemaEditor expand toggle updates shared state readable by hooks under the same tree", async () => {
    const wrapper = mount(JsonSchemaEditor, {
      props: {
        schema: {
          type: "object",
          properties: {
            age: { type: "integer", minimum: 0 },
          },
        },
      },
    });

    const card = wrapper.find('[data-jse-property="age"]');
    expect(card.find("[data-jse-expand-toggle]").exists()).toBe(true);
    await card.find("[data-jse-expand-toggle]").trigger("click");
    await nextTick();
    expect(card.find(".jse-property-body").exists()).toBe(true);
  });
});
