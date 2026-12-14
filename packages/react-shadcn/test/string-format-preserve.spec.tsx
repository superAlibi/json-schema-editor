import type { JSONSchema, ObjectJSONSchema } from "@jse-editor/core";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { JsonSchemaEditor } from "../src/index.ts";

function Controlled({
  initial,
  onChange,
}: {
  initial: JSONSchema;
  onChange: (schema: JSONSchema) => void;
}) {
  const [schema, setSchema] = useState(initial);
  return (
    <JsonSchemaEditor
      schema={schema}
      onSchemaChange={(next) => {
        setSchema(next);
        onChange(next);
      }}
    />
  );
}

function expand(container: HTMLElement, name: string) {
  const card = container.querySelector(`[data-jse-property="${name}"]`);
  expect(card).toBeTruthy();
  const toggle = card!.querySelector("[data-jse-expand-toggle]");
  if (toggle && toggle.getAttribute("aria-expanded") !== "true") {
    fireEvent.click(toggle);
  }
}

describe("string format changes preserve existing schema content", () => {
  afterEach(() => {
    cleanup();
  });

  it("keeps parent object content when a nested string format changes", () => {
    const schema: JSONSchema = {
      type: "object",
      properties: {
        ubos: {
          type: "object",
          title: "Ubos",
          description: "parent object",
          required: ["code"],
          properties: {
            code: {
              type: "string",
              title: "Code",
              description: "keep code",
              minLength: 2,
              pattern: "^[a-z]+$",
              default: "ab",
            },
            sibling: { type: "string", minLength: 1 },
          },
        },
      },
    };
    let latest: JSONSchema = schema;
    const { container } = render(
      <Controlled
        initial={schema}
        onChange={(next) => {
          latest = next;
        }}
      />,
    );

    expand(container, "ubos");
    expand(container, "code");
    const select = container.querySelector(
      '[data-jse-property="code"] [data-jse-string-format-select]',
    ) as HTMLSelectElement | null;
    expect(select).toBeTruthy();
    fireEvent.change(select!, { target: { value: "email" } });

    const ubos = (latest as ObjectJSONSchema).properties?.ubos as ObjectJSONSchema;
    expect(ubos.type).toBe("object");
    expect(ubos.title).toBe("Ubos");
    expect(ubos.description).toBe("parent object");
    expect(ubos.required).toEqual(["code"]);
    expect(ubos.properties?.sibling).toEqual({ type: "string", minLength: 1 });
    expect(ubos.properties?.code).toEqual({
      type: "string",
      title: "Code",
      description: "keep code",
      minLength: 2,
      pattern: "^[a-z]+$",
      default: "ab",
      format: "email",
    });
  });

  it("keeps array item object content when a nested string format changes", () => {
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
              name: { type: "string", minLength: 1, default: "a" },
              flag: { type: "boolean" },
            },
          },
        },
      },
    };
    let latest: JSONSchema = schema;
    const { container } = render(
      <Controlled
        initial={schema}
        onChange={(next) => {
          latest = next;
        }}
      />,
    );
    expand(container, "rows");
    expand(container, "name");
    const select = container.querySelector(
      '[data-jse-property="name"] [data-jse-string-format-select]',
    ) as HTMLSelectElement | null;
    expect(select).toBeTruthy();
    fireEvent.change(select!, { target: { value: "hostname" } });

    const rows = (latest as ObjectJSONSchema).properties?.rows as ObjectJSONSchema;
    expect(rows.items).toEqual({
      type: "object",
      title: "Row",
      required: ["name"],
      properties: {
        name: { type: "string", minLength: 1, default: "a", format: "hostname" },
        flag: { type: "boolean" },
      },
    });
  });
});
