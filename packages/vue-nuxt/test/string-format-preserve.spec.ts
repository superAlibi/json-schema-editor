import type { JSONSchema, ObjectJSONSchema } from "@jse-editor/core";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { JsonSchemaEditor } from "../src/index.ts";

async function expand(wrapper: ReturnType<typeof mount>, name: string) {
  const cards = wrapper.findAll(`[data-jse-property="${name}"]`);
  const card = cards[cards.length - 1];
  expect(card?.exists()).toBe(true);
  const toggle = card!.find("[data-jse-expand-toggle]");
  if (toggle.exists() && toggle.attributes("aria-expanded") !== "true") {
    await toggle.trigger("click");
    await nextTick();
  }
  return card!;
}

function latest(wrapper: ReturnType<typeof mount>): ObjectJSONSchema {
  const emitted = wrapper.emitted("update:schema");
  expect(emitted).toBeTruthy();
  return emitted!.at(-1)![0] as ObjectJSONSchema;
}

describe("string format changes preserve existing schema content", () => {
  it("keeps a top-level string field constraints and siblings", async () => {
    const schema: JSONSchema = {
      type: "object",
      properties: {
        userId: { type: "string", minLength: 3, description: "Unique user identifier" },
        age: { type: "integer", minimum: 0 },
      },
      required: ["userId"],
    };
    const wrapper = mount(JsonSchemaEditor, { props: { schema } });
    await expand(wrapper, "userId");
    await wrapper
      .find('[data-jse-property="userId"] [data-jse-string-format-select]')
      .setValue("email");
    await nextTick();

    const next = latest(wrapper);
    expect(next.properties?.userId).toEqual({
      type: "string",
      minLength: 3,
      description: "Unique user identifier",
      format: "email",
    });
    expect(next.properties?.age).toEqual({ type: "integer", minimum: 0 });
    expect(next.required).toEqual(["userId"]);
  });

  it("keeps parent object content when a nested string format changes", async () => {
    const schema: JSONSchema = {
      type: "object",
      title: "UserProfile",
      properties: {
        ubos: {
          type: "object",
          title: "Ubos",
          description: "parent object",
          required: ["code"],
          additionalProperties: false,
          properties: {
            code: {
              type: "string",
              title: "Code",
              description: "keep code",
              minLength: 2,
              maxLength: 12,
              pattern: "^[a-z]+$",
              default: "ab",
              examples: ["ab"],
            },
            sibling: { type: "string", minLength: 1, description: "sibling" },
            child: {
              type: "object",
              properties: { leaf: { type: "boolean", default: true } },
            },
          },
        },
        userId: { type: "string", minLength: 3 },
      },
      required: ["userId"],
    };

    const wrapper = mount(JsonSchemaEditor, { props: { schema } });
    await expand(wrapper, "ubos");
    await expand(wrapper, "code");
    await wrapper
      .find('[data-jse-property="code"] [data-jse-string-format-select]')
      .setValue("email");
    await nextTick();

    const next = latest(wrapper);
    const ubos = next.properties?.ubos as ObjectJSONSchema;
    expect(ubos.type).toBe("object");
    expect(ubos.title).toBe("Ubos");
    expect(ubos.description).toBe("parent object");
    expect(ubos.required).toEqual(["code"]);
    expect(ubos.additionalProperties).toBe(false);
    expect(ubos.properties?.sibling).toEqual({
      type: "string",
      minLength: 1,
      description: "sibling",
    });
    expect(ubos.properties?.child).toEqual({
      type: "object",
      properties: { leaf: { type: "boolean", default: true } },
    });
    expect(ubos.properties?.code).toEqual({
      type: "string",
      title: "Code",
      description: "keep code",
      minLength: 2,
      maxLength: 12,
      pattern: "^[a-z]+$",
      default: "ab",
      examples: ["ab"],
      format: "email",
    });
    expect(next.properties?.userId).toEqual({ type: "string", minLength: 3 });
    expect(next.required).toEqual(["userId"]);
  });

  it("keeps ancestor objects when a deeply nested string format changes", async () => {
    const schema: JSONSchema = {
      type: "object",
      properties: {
        outer: {
          type: "object",
          title: "Outer",
          properties: {
            mid: {
              type: "object",
              title: "Mid",
              required: ["leaf"],
              properties: {
                leaf: { type: "string", minLength: 1, default: "x", description: "leaf" },
                keep: { type: "number", minimum: 2 },
              },
            },
          },
        },
      },
    };
    const wrapper = mount(JsonSchemaEditor, { props: { schema } });
    await expand(wrapper, "outer");
    await expand(wrapper, "mid");
    await expand(wrapper, "leaf");
    await wrapper
      .find('[data-jse-property="leaf"] [data-jse-string-format-select]')
      .setValue("uuid");
    await nextTick();

    const next = latest(wrapper);
    const outer = next.properties?.outer as ObjectJSONSchema;
    const mid = outer.properties?.mid as ObjectJSONSchema;
    expect(outer.type).toBe("object");
    expect(outer.title).toBe("Outer");
    expect(mid.type).toBe("object");
    expect(mid.title).toBe("Mid");
    expect(mid.required).toEqual(["leaf"]);
    expect(mid.properties?.keep).toEqual({ type: "number", minimum: 2 });
    expect(mid.properties?.leaf).toEqual({
      type: "string",
      minLength: 1,
      default: "x",
      description: "leaf",
      format: "uuid",
    });
  });

  it("keeps array item object content when a nested string format changes", async () => {
    const schema: JSONSchema = {
      type: "object",
      properties: {
        rows: {
          type: "array",
          minItems: 1,
          items: {
            type: "object",
            title: "Row",
            required: ["name"],
            properties: {
              name: { type: "string", minLength: 1, description: "n", default: "a" },
              flag: { type: "boolean" },
            },
          },
        },
      },
    };
    const wrapper = mount(JsonSchemaEditor, { props: { schema } });
    await expand(wrapper, "rows");
    await expand(wrapper, "name");
    await wrapper
      .find('[data-jse-property="name"] [data-jse-string-format-select]')
      .setValue("hostname");
    await nextTick();

    const rows = latest(wrapper).properties?.rows as ObjectJSONSchema;
    expect(rows.type).toBe("array");
    expect(rows.minItems).toBe(1);
    expect(rows.items).toEqual({
      type: "object",
      title: "Row",
      required: ["name"],
      properties: {
        name: {
          type: "string",
          minLength: 1,
          description: "n",
          default: "a",
          format: "hostname",
        },
        flag: { type: "boolean" },
      },
    });
  });

  it("keeps array item string constraints when the item format changes", async () => {
    const schema: JSONSchema = {
      type: "object",
      properties: {
        tags: {
          type: "array",
          minItems: 1,
          maxItems: 4,
          items: {
            type: "string",
            minLength: 2,
            maxLength: 8,
            pattern: "^t",
            default: "t1",
            title: "Tag",
          },
        },
      },
    };
    const wrapper = mount(JsonSchemaEditor, { props: { schema } });
    await expand(wrapper, "tags");
    await wrapper
      .find('[data-jse-property="tags"] [data-jse-string-format-select]')
      .setValue("email");
    await nextTick();

    expect(latest(wrapper).properties?.tags).toEqual({
      type: "array",
      minItems: 1,
      maxItems: 4,
      items: {
        type: "string",
        minLength: 2,
        maxLength: 8,
        pattern: "^t",
        default: "t1",
        title: "Tag",
        format: "email",
      },
    });
  });

  it("keeps parent object content when a nested string pattern changes", async () => {
    const schema: JSONSchema = {
      type: "object",
      properties: {
        box: {
          type: "object",
          title: "Box",
          properties: {
            inner: { type: "string", pattern: "a", minLength: 1, description: "d" },
            other: { type: "integer" },
          },
        },
      },
    };
    const wrapper = mount(JsonSchemaEditor, { props: { schema } });
    await expand(wrapper, "box");
    await expand(wrapper, "inner");
    const inputs = wrapper.find('[data-jse-property="inner"]').findAll("input");
    const patternInput = inputs.find((input) => (input.element as HTMLInputElement).value === "a");
    expect(patternInput).toBeTruthy();
    await patternInput!.setValue("b");
    await patternInput!.trigger("change");
    await nextTick();

    const box = latest(wrapper).properties?.box as ObjectJSONSchema;
    expect(box.type).toBe("object");
    expect(box.properties?.other).toEqual({ type: "integer" });
    expect(box.properties?.inner).toEqual({
      type: "string",
      pattern: "b",
      minLength: 1,
      description: "d",
    });
  });
});
