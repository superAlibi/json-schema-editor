import type { EditorFieldType, JSONSchema, ObjectJSONSchema } from "@jse-editor/core";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import {
  JsonSchemaEditor,
  JsonSchemaPreview,
  SchemaVisualEditor,
} from "../src/index.ts";

function ControlledEditor({
  initial,
  showJsonEditor,
}: {
  initial: JSONSchema;
  showJsonEditor?: boolean;
}) {
  const [schema, setSchema] = useState(initial);
  return (
    <JsonSchemaEditor
      schema={schema}
      showJsonEditor={showJsonEditor}
      onSchemaChange={setSchema}
    />
  );
}

function ControlledVisual({ initial }: { initial: JSONSchema }) {
  const [schema, setSchema] = useState(initial);
  return <SchemaVisualEditor schema={schema} onSchemaChange={setSchema} />;
}

describe("JsonSchemaEditor & SchemaVisualEditor", () => {
  afterEach(() => {
    cleanup();
  });

  it("exports JsonSchemaPreview as a standalone package component", async () => {
    const { container, unmount } = render(
      <JsonSchemaPreview
        schema={{ type: "object", properties: { a: { type: "string" } } }}
        readOnly
      />,
    );

    await waitFor(() => {
      expect(container.querySelector(".jse-json-panel")).toBeTruthy();
      expect(container.querySelector(".cm-editor")).toBeTruthy();
      expect(container.querySelector(".cm-lineNumbers")).toBeTruthy();
    });
    unmount();
  });

  it("renders existing properties and emits onSchemaChange when toggling required or deleting", async () => {
    const initial: ObjectJSONSchema = {
      type: "object",
      properties: {
        username: { type: "string", description: "Login name" },
        age: { type: "integer" },
      },
      required: ["username"],
    };

    let latest: ObjectJSONSchema | undefined;
    const Harness = () => {
      const [schema, setSchema] = useState<JSONSchema>(initial);
      return (
        <JsonSchemaEditor
          schema={schema}
          onSchemaChange={(next) => {
            latest = next as ObjectJSONSchema;
            setSchema(next);
          }}
        />
      );
    };

    const { container, unmount } = render(<Harness />);

    expect(container.querySelector('[data-jse-property="username"]')).toBeTruthy();
    expect(container.querySelector('[data-jse-property="age"]')).toBeTruthy();

    const ageCard = container.querySelector('[data-jse-property="age"]')!;
    fireEvent.click(ageCard.querySelector("[data-jse-required-toggle]")!);

    await waitFor(() => {
      expect(latest?.required).toEqual(["username", "age"]);
    });

    fireEvent.click(
      container.querySelector('[data-jse-property="age"] [data-jse-delete-property]')!,
    );

    await waitFor(() => {
      expect(latest?.properties?.age).toBeUndefined();
      expect(latest?.required).toEqual(["username"]);
    });
    unmount();
  });

  it("supports adding a field via AddFieldButton dialog with default fallback", async () => {
    let latest: ObjectJSONSchema | undefined;
    const Harness = () => {
      const [schema, setSchema] = useState<JSONSchema>({ type: "object", properties: {} });
      return (
        <JsonSchemaEditor
          schema={schema}
          onSchemaChange={(next) => {
            latest = next as ObjectJSONSchema;
            setSchema(next);
          }}
        />
      );
    };

    const { unmount } = render(<Harness />);

    fireEvent.click(document.querySelector("[data-jse-add-field-trigger]")!);

    await waitFor(() => {
      expect(
        document.body.querySelector<HTMLInputElement>('[data-jse-role="default-key-input"]'),
      ).toBeTruthy();
    });

    const keyInput = document.body.querySelector<HTMLInputElement>(
      '[data-jse-role="default-key-input"]',
    )!;
    fireEvent.change(keyInput, { target: { value: "email" } });

    fireEvent.click(document.body.querySelector("[data-jse-add-field-confirm]")!);

    await waitFor(() => {
      expect(latest?.properties?.email).toEqual({ type: "string" });
    });
    unmount();
  });

  it("syncs edits from the built-in JSON source panel back to the visual editor", async () => {
    const { container, unmount } = render(
      <ControlledEditor
        initial={{ type: "object", properties: {} }}
        showJsonEditor
      />,
    );

    await waitFor(() => {
      expect(container.querySelector("[data-jse-json-textarea] .cm-editor")).toBeTruthy();
    });

    const host = container.querySelector("[data-jse-json-textarea]") as HTMLElement;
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

    await waitFor(() => {
      expect(container.querySelector('[data-jse-property="title"]')).toBeTruthy();
    });
    unmount();
  });

  it("allows SchemaVisualEditor to work standalone with schema and onSchemaChange", async () => {
    let latest: ObjectJSONSchema | undefined;
    const Harness = () => {
      const [schema, setSchema] = useState<JSONSchema>({
        type: "object",
        properties: {
          active: { type: "boolean" },
        },
      });
      return (
        <SchemaVisualEditor
          schema={schema}
          onSchemaChange={(next) => {
            latest = next as ObjectJSONSchema;
            setSchema(next);
          }}
        />
      );
    };

    const { container, unmount } = render(<Harness />);

    expect(container.querySelector('[data-jse-property="active"]')).toBeTruthy();
    fireEvent.click(
      container.querySelector('[data-jse-property="active"] [data-jse-required-toggle]')!,
    );

    await waitFor(() => {
      expect(latest?.required).toEqual(["active"]);
    });
    unmount();
  });

  it("merges shell title into the left visual toolbar and leaves JSON toolbar alone", async () => {
    const { container, unmount } = render(
      <ControlledEditor
        initial={{ type: "object", properties: { a: { type: "string" } } }}
        showJsonEditor
      />,
    );

    expect(
      container.querySelector("[data-jse-visual-toolbar] [data-jse-shell-title]"),
    ).toBeTruthy();
    expect(
      container.querySelector("[data-jse-visual-toolbar] [data-jse-root-type-select]"),
    ).toBeTruthy();
    expect(container.querySelectorAll("[data-jse-root] > .jse-toolbar").length).toBe(0);
    expect(container.querySelector(".jse-json-panel .jse-toolbar")).toBeTruthy();
    unmount();
  });

  it("allows customizing the visual toolbar via render props and toolbarActions", async () => {
    let addFieldCalls = 0;
    let changeGroupType: EditorFieldType | undefined;
    let fullscreenCalls = 0;

    const { container, unmount } = render(
      <JsonSchemaEditor
        schema={{ type: "object", properties: { a: { type: "string" } } }}
        showJsonEditor={false}
        showFullscreen
        toolbarActions={{
          addField: () => {
            addFieldCalls += 1;
          },
          changeGroup: (type) => {
            changeGroupType = type;
          },
          toggleFullscreen: () => {
            fullscreenCalls += 1;
          },
        }}
        renderToolbarEnd={() => (
          <button type="button" data-jse-toolbar-extra="">
            extra
          </button>
        )}
      />,
    );

    expect(container.querySelector("[data-jse-toolbar-extra]")).toBeTruthy();
    fireEvent.click(container.querySelector("[data-jse-add-field-trigger]")!);
    expect(addFieldCalls).toBe(1);

    fireEvent.click(container.querySelector("[data-jse-fullscreen-toggle]")!);
    expect(fullscreenCalls).toBe(1);

    fireEvent.click(
      container.querySelector("[data-jse-root-type-select] [data-jse-type-trigger]")!,
    );
    fireEvent.click(container.querySelector('[data-jse-type-option="array"]')!);
    expect(changeGroupType).toBe("array");
    expect(container.querySelector('[data-jse-property="a"]')).toBeTruthy();
    unmount();
  });

  it("switches root type from the visual toolbar type selector", async () => {
    let latestSchema: JSONSchema | undefined;
    let latestRootType: EditorFieldType | undefined;

    const Harness = () => {
      const [schema, setSchema] = useState<JSONSchema>({
        type: "object",
        properties: { a: { type: "string" } },
      });
      return (
        <SchemaVisualEditor
          schema={schema}
          onSchemaChange={(next) => {
            latestSchema = next;
            setSchema(next);
          }}
          onRootTypeChange={(next) => {
            latestRootType = next;
          }}
        />
      );
    };

    const { container, unmount } = render(<Harness />);

    expect(container.querySelector("[data-jse-root-type-select]")).toBeTruthy();
    expect(container.querySelector('[data-jse-property="a"]')).toBeTruthy();

    fireEvent.click(
      container.querySelector("[data-jse-root-type-select] [data-jse-type-trigger]")!,
    );
    fireEvent.click(container.querySelector('[data-jse-type-option="array"]')!);

    await waitFor(() => {
      expect(latestRootType).toBe("array");
      expect(latestSchema).toMatchObject({ type: "array" });
      expect(container.querySelector("[data-jse-root-type-editor]")).toBeTruthy();
    });
    unmount();
  });

  it("applies controlled rootType and notifies onRootTypeChange / non-object root panel", async () => {
    let latestSchema: JSONSchema | undefined;
    let latestRootType: EditorFieldType | undefined;
    let setRootTypeExternal: ((next: EditorFieldType) => void) | undefined;

    const Harness = () => {
      const [schema, setSchema] = useState<JSONSchema>({
        type: "object",
        properties: { a: { type: "string" } },
      });
      const [rootType, setRootType] = useState<EditorFieldType>("array");
      setRootTypeExternal = setRootType;
      return (
        <JsonSchemaEditor
          schema={schema}
          rootType={rootType}
          showJsonEditor={false}
          onSchemaChange={(next) => {
            latestSchema = next;
            setSchema(next);
          }}
          onRootTypeChange={(next) => {
            latestRootType = next;
            setRootType(next);
          }}
        />
      );
    };

    const { container, unmount } = render(<Harness />);

    await waitFor(() => {
      expect(container.querySelector("[data-jse-root-type-editor]")).toBeTruthy();
      expect(container.querySelector('[data-jse-property="a"]')).toBeFalsy();
      expect(latestRootType).toBe("array");
      expect(latestSchema).toEqual({ type: "array", items: { type: "string" } });
    });

    setRootTypeExternal?.("string");

    await waitFor(() => {
      expect(latestRootType).toBe("string");
      expect(latestSchema).toEqual({ type: "string" });
    });
    unmount();
  });

  it("seeds root title/description from props and keeps the editable root meta panel", async () => {
    let latest: ObjectJSONSchema | undefined;
    const Harness = () => {
      const [schema, setSchema] = useState<JSONSchema>({
        type: "object",
        properties: {
          id: { type: "string" },
        },
      });
      return (
        <SchemaVisualEditor
          schema={schema}
          title="User"
          description="Profile payload"
          onSchemaChange={(next) => {
            latest = next as ObjectJSONSchema;
            setSchema(next);
          }}
        />
      );
    };

    const { container, unmount } = render(<Harness />);

    expect(container.querySelector("[data-jse-root-meta]")).toBeTruthy();
    expect(container.querySelector("[data-jse-root-title]")?.textContent).toBe("User");
    expect(
      (container.querySelector("[data-jse-root-description-input]") as HTMLInputElement).value,
    ).toBe("Profile payload");

    await waitFor(() => {
      expect(latest).toMatchObject({
        type: "object",
        title: "User",
        description: "Profile payload",
      });
    });

    fireEvent.click(container.querySelector("[data-jse-root-title]")!);
    const titleInput = await waitFor(
      () => container.querySelector('[data-jse-role="default-title-input"]') as HTMLInputElement,
    );
    fireEvent.change(titleInput, { target: { value: "Account" } });
    fireEvent.keyDown(titleInput, { key: "Enter" });

    await waitFor(() => {
      expect(latest?.title).toBe("Account");
      expect(latest?.description).toBe("Profile payload");
    });

    const desc = container.querySelector(
      "[data-jse-root-description-input]",
    ) as HTMLInputElement;
    fireEvent.change(desc, { target: { value: "Account document" } });
    fireEvent.blur(desc);

    await waitFor(() => {
      expect(latest?.title).toBe("Account");
      expect(latest?.description).toBe("Account document");
    });
    unmount();
  });

  it("hides root title/description when hidePropertyMeta is true", async () => {
    const { container, unmount } = render(
      <SchemaVisualEditor
        schema={{
          type: "object",
          title: "Hidden",
          description: "Nope",
          properties: {},
        }}
        hidePropertyMeta
      />,
    );
    expect(container.querySelector("[data-jse-root-meta]")).toBeFalsy();
    unmount();
  });

  it("shows the empty-fields toolbar hint only when the schema has no properties", async () => {
    const empty = render(
      <ControlledVisual initial={{ type: "object", properties: {} }} />,
    );
    expect(empty.container.querySelector(".jse-toolbar .jse-muted")).toBeTruthy();
    expect(empty.container.querySelector(".jse-empty")).toBeTruthy();
    empty.unmount();

    const populated = render(
      <ControlledVisual
        initial={{
          type: "object",
          properties: {
            prefix: { type: "string" },
            catalogGroup: { type: "string" },
          },
        }}
      />,
    );
    expect(populated.container.querySelector(".jse-toolbar .jse-muted")).toBeFalsy();
    expect(populated.container.querySelector(".jse-empty")).toBeFalsy();
    expect(populated.container.querySelector('[data-jse-property="prefix"]')).toBeTruthy();
    populated.unmount();
  });
});
