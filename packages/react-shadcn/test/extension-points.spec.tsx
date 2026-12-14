import type { ObjectJSONSchema } from "@jse-editor/core";
import { defineRendererEntry, fieldTypeIs, isSlot, rankWith } from "@jse-editor/ui-schema";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { type FC, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { JsonSchemaEditor } from "../src/index.ts";
import type {
  ExpandSymbolContext,
  KeyInputContext,
  PropertyLabelContext,
  StringFormatContext,
  TitleInputContext,
  TypePanelContext,
  TypeSelectorContext,
} from "@jse-editor/ui-schema";

const CustomKeyPicker: FC<KeyInputContext> = (props) => (
  <div data-custom-key-picker={props.mode}>
    <button
      type="button"
      data-pick-key="user_id"
      onClick={() => {
        props.onUpdateMeta?.({
          title: "User ID",
          description: "Unique user identifier",
        });
        props.onUpdate("user_id");
        if (props.mode === "rename") props.onCommit?.();
      }}
    >
      Pick user_id
    </button>
  </div>
);

const CustomTitlePicker: FC<TitleInputContext> = (props) => (
  <div data-custom-title-picker={props.mode}>
    <button
      type="button"
      data-pick-title="Display Name"
      onClick={() => {
        props.onUpdate("Display Name");
        props.onCommit?.();
      }}
    >
      Pick title
    </button>
  </div>
);

function ControlledEditor({
  schema: initial,
  renderers,
  hidePropertyMeta,
  disabledFieldTypes,
  onLatest,
}: {
  schema: ObjectJSONSchema;
  renderers?: Parameters<typeof JsonSchemaEditor>[0]["renderers"];
  hidePropertyMeta?: boolean;
  disabledFieldTypes?: Parameters<typeof JsonSchemaEditor>[0]["disabledFieldTypes"];
  onLatest?: (schema: ObjectJSONSchema) => void;
}) {
  const [schema, setSchema] = useState(initial);
  return (
    <JsonSchemaEditor
      schema={schema}
      renderers={renderers}
      hidePropertyMeta={hidePropertyMeta}
      disabledFieldTypes={disabledFieldTypes}
      onSchemaChange={(next) => {
        onLatest?.(next as ObjectJSONSchema);
        setSchema(next as ObjectJSONSchema);
      }}
    />
  );
}

describe("Renderer registry extension points", () => {
  afterEach(() => {
    cleanup();
  });

  it("uses default renderers for key/title and edits description in expanded body", async () => {
    let latest: ObjectJSONSchema | undefined;
    const { container } = render(
      <ControlledEditor
        schema={{
          type: "object",
          properties: {
            status: {
              type: "string",
              title: "Status",
              description: "Workflow state",
              oneOf: [{ const: "draft", title: "Draft" }],
            },
          },
        }}
        onLatest={(s) => {
          latest = s;
        }}
      />,
    );

    fireEvent.click(
      container.querySelector('[data-jse-property="status"] [data-jse-property-name]')!,
    );
    await waitFor(() => {
      expect(container.querySelector('[data-jse-role="default-key-input"]')).toBeTruthy();
    });

    fireEvent.click(
      container.querySelector('[data-jse-property="status"] [data-jse-property-title]')!,
    );
    await waitFor(() => {
      expect(container.querySelector('[data-jse-role="default-title-input"]')).toBeTruthy();
    });

    expect(
      container.querySelector('[data-jse-property="status"] [data-jse-property-description]'),
    ).toBeFalsy();

    fireEvent.click(
      container.querySelector('[data-jse-property="status"] [data-jse-expand-toggle]')!,
    );
    await waitFor(() => {
      expect(
        container.querySelector(
          '[data-jse-property="status"] [data-jse-property-description-input]',
        ),
      ).toBeTruthy();
    });

    const descInput = container.querySelector(
      '[data-jse-property="status"] [data-jse-property-description-input]',
    ) as HTMLInputElement;
    fireEvent.change(descInput, { target: { value: "Updated workflow state" } });
    fireEvent.blur(descInput);

    await waitFor(() => {
      expect((latest?.properties?.status as ObjectJSONSchema).description).toBe(
        "Updated workflow state",
      );
    });
    expect(container.querySelector('[data-jse-role="default-oneof-input"]')).toBeTruthy();
  });

  it("custom key renderer outranks default and owns title/description via onUpdateMeta", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    let latest: ObjectJSONSchema | undefined;

    const { container, unmount } = render(
      <ControlledEditor
        schema={{
          type: "object",
          properties: {
            legacy_id: { type: "string" },
          },
        }}
        renderers={[
          defineRendererEntry({
            name: "customKey",
            renderer: CustomKeyPicker,
            tester: rankWith(5, isSlot("keyInput")),
          }),
        ]}
        onLatest={(s) => {
          latest = s;
        }}
      />,
    );

    expect(
      container.querySelector('[data-jse-property="legacy_id"] [data-jse-property-title]'),
    ).toBeFalsy();

    fireEvent.click(
      container.querySelector('[data-jse-property="legacy_id"] [data-jse-property-name]')!,
    );
    await waitFor(() => {
      expect(container.querySelector('[data-custom-key-picker="rename"]')).toBeTruthy();
    });

    fireEvent.click(container.querySelector('[data-pick-key="user_id"]')!);

    await waitFor(() => {
      expect(latest?.properties?.user_id).toEqual({
        type: "string",
        title: "User ID",
        description: "Unique user identifier",
      });
    });

    warnSpy.mockRestore();
    unmount();
  });

  it("custom typePanel replaces string expansion panel", async () => {
    const CustomStringPanel: FC<TypePanelContext & { uiOptions?: { tag?: string } }> = (
      props,
    ) => (
      <div data-custom-string-panel={String(props.uiOptions?.tag ?? "")}>
        custom string panel
      </div>
    );

    const { container } = render(
      <ControlledEditor
        schema={{
          type: "object",
          properties: {
            title: { type: "string", minLength: 1 },
          },
        }}
        renderers={[
          defineRendererEntry({
            name: "customStringPanel",
            renderer: CustomStringPanel,
            tester: rankWith(5, isSlot("typePanel"), fieldTypeIs("string")),
            defaultOptions: { tag: "demo" },
          }),
        ]}
      />,
    );

    fireEvent.click(
      container.querySelector('[data-jse-property="title"] [data-jse-expand-toggle]')!,
    );
    await waitFor(() => {
      expect(container.querySelector('[data-custom-string-panel="demo"]')).toBeTruthy();
      expect(
        container.querySelector(
          '[data-jse-type-panel][data-jse-renderer="customStringPanel"]',
        ),
      ).toBeTruthy();
    });
  });

  it("custom expandSymbol replaces default chevron when label is not customized", async () => {
    const TextExpand: FC<ExpandSymbolContext> = (props) =>
      props.canExpand ? (
        <button
          type="button"
          data-jse-expand-toggle=""
          data-custom-expand={props.expanded ? "open" : "closed"}
          onClick={() => props.onToggle()}
        >
          {props.expanded ? "hide" : "show"}
        </button>
      ) : (
        <span data-jse-expand-spacer="" />
      );

    const { container } = render(
      <ControlledEditor
        schema={{
          type: "object",
          properties: {
            email: { type: "string", format: "email" },
          },
        }}
        renderers={[
          defineRendererEntry({
            name: "textExpand",
            renderer: TextExpand,
            tester: rankWith(5, isSlot("expandSymbol")),
          }),
        ]}
      />,
    );

    const card = container.querySelector('[data-jse-property="email"]')!;
    expect(card.querySelector('[data-custom-expand="closed"]')).toBeTruthy();
    expect(card.querySelector('[data-jse-role="default-expand-symbol"]')).toBeFalsy();

    fireEvent.click(card.querySelector("[data-jse-expand-toggle]")!);
    await waitFor(() => {
      expect(card.querySelector('[data-custom-expand="open"]')).toBeTruthy();
      expect(card.querySelector(".jse-property-body")).toBeTruthy();
    });
  });

  it("custom label suppresses child slots including expandSymbol", async () => {
    const CustomLabel: FC<PropertyLabelContext> = (props) => (
      <div data-custom-property-label={props.name}>
        {props.canExpand ? (
          <button
            type="button"
            data-jse-expand-toggle=""
            data-custom-label-expand={props.expanded ? "open" : "closed"}
            onClick={() => props.onToggleExpand()}
          >
            exp
          </button>
        ) : null}
        <span data-custom-label-type={props.fieldType}>{String(props.fieldType)}</span>
        <button
          type="button"
          data-custom-label-req="true"
          onClick={() => props.onRequiredToggle()}
        >
          {props.required ? "req" : "opt"}
        </button>
      </div>
    );

    const TextExpand: FC<ExpandSymbolContext> = () => (
      <button type="button" data-should-not-appear-expand="">
        x
      </button>
    );

    let latest: ObjectJSONSchema | undefined;
    const { container } = render(
      <ControlledEditor
        schema={{
          type: "object",
          properties: {
            userId: { type: "string", title: "User ID" },
          },
          required: ["userId"],
        }}
        renderers={[
          defineRendererEntry({
            name: "customLabel",
            renderer: CustomLabel,
            tester: rankWith(5, isSlot("label")),
          }),
          defineRendererEntry({
            name: "shouldNotAppearKey",
            renderer: CustomKeyPicker,
            tester: rankWith(9, isSlot("keyInput")),
          }),
          defineRendererEntry({
            name: "shouldNotAppearExpand",
            renderer: TextExpand,
            tester: rankWith(9, isSlot("expandSymbol")),
          }),
        ]}
        onLatest={(s) => {
          latest = s;
        }}
      />,
    );

    const card = container.querySelector('[data-jse-property="userId"]')!;
    expect(card.querySelector('[data-custom-property-label="userId"]')).toBeTruthy();
    expect(card.querySelector("[data-jse-type-trigger]")).toBeFalsy();
    expect(card.querySelector("[data-jse-property-name]")).toBeFalsy();
    expect(card.querySelector("[data-jse-required-toggle]")).toBeFalsy();
    expect(card.querySelector("[data-custom-key-picker]")).toBeFalsy();
    expect(card.querySelector("[data-should-not-appear-expand]")).toBeFalsy();
    expect(card.querySelector('[data-jse-role="default-expand-symbol"]')).toBeFalsy();

    fireEvent.click(card.querySelector("[data-custom-label-expand]")!);
    await waitFor(() => {
      expect(card.querySelector('[data-custom-label-expand="open"]')).toBeTruthy();
      expect(card.querySelector(".jse-property-body")).toBeTruthy();
    });

    fireEvent.click(card.querySelector("[data-custom-label-req]")!);
    await waitFor(() => {
      expect(latest?.required ?? []).not.toContain("userId");
    });
  });

  it("custom stringFormat replaces format control inside string typePanel", async () => {
    const PillFormat: FC<StringFormatContext> = (props) => (
      <div data-custom-string-format={props.modelValue}>
        {props.options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            data-pick-format={opt.value}
            onClick={() => props.onUpdate(opt.value)}
          >
            {opt.value}
          </button>
        ))}
      </div>
    );

    let latest: ObjectJSONSchema | undefined;
    const { container } = render(
      <ControlledEditor
        schema={{
          type: "object",
          properties: {
            email: { type: "string", format: "email" },
          },
        }}
        renderers={[
          defineRendererEntry({
            name: "pillFormat",
            renderer: PillFormat,
            tester: rankWith(5, isSlot("stringFormat")),
          }),
        ]}
        onLatest={(s) => {
          latest = s;
        }}
      />,
    );

    fireEvent.click(
      container.querySelector('[data-jse-property="email"] [data-jse-expand-toggle]')!,
    );
    await waitFor(() => {
      expect(container.querySelector('[data-custom-string-format="email"]')).toBeTruthy();
      expect(container.querySelector("[data-jse-string-format-select]")).toBeFalsy();
    });

    fireEvent.click(container.querySelector('[data-pick-format="none"]')!);
    await waitFor(() => {
      expect((latest?.properties?.email as ObjectJSONSchema).format).toBeUndefined();
    });
  });

  it("unknown type without typePanel renders no blank placeholder", async () => {
    const { container } = render(
      <ControlledEditor
        schema={{
          type: "object",
          properties: {
            empty: { type: "null" },
          },
        }}
        hidePropertyMeta
      />,
    );

    const card = container.querySelector('[data-jse-property="empty"]')!;
    expect(card.querySelector("[data-jse-expand-toggle]")).toBeFalsy();
    expect(card.querySelector("[data-jse-type-panel]")).toBeFalsy();
    expect(card.querySelector(".jse-property-body")).toBeFalsy();
  });

  it("custom typeSelector + unsupported type hides expand panel", async () => {
    const NarrowTypeSelector: FC<TypeSelectorContext> = (props) => (
      <div data-narrow-type-selector={props.modelValue}>
        {(props.options as string[]).join(",")}
      </div>
    );

    const { container } = render(
      <ControlledEditor
        schema={{
          type: "object",
          properties: {
            ok: { type: "string" },
            legacy: { type: "boolean" },
          },
        }}
        disabledFieldTypes={["boolean", "null", "object", "array", "oneOf", "anyOf", "allOf", "ref"]}
        renderers={[
          defineRendererEntry({
            name: "narrowType",
            renderer: NarrowTypeSelector,
            tester: rankWith(5, isSlot("typeSelector")),
          }),
        ]}
        hidePropertyMeta
      />,
    );

    const okCard = container.querySelector('[data-jse-property="ok"]')!;
    const legacyCard = container.querySelector('[data-jse-property="legacy"]')!;

    expect(okCard.querySelector("[data-jse-expand-toggle]")).toBeTruthy();
    expect(legacyCard.querySelector("[data-jse-expand-toggle]")).toBeFalsy();
    expect(legacyCard.querySelector("[data-jse-type-panel]")).toBeFalsy();
    expect(legacyCard.textContent).not.toMatch(/\bnull\b/);
  });
});
