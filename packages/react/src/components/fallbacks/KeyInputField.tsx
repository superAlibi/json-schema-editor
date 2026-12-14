import type { JSONSchema } from "@jse-editor/core";
import type { KeyInputContext } from "@jse-editor/ui-schema";
import { createElement, type FC, useMemo } from "react";
import { dispatchAtPath, useEditorRenderers } from "../../hooks/useEditorRenderers.ts";

export type KeyInputFieldProps = KeyInputContext & { schema?: JSONSchema };

export const KeyInputField: FC<KeyInputFieldProps> = (props) => {
  const registry = useEditorRenderers();
  const entry = useMemo(
    () =>
      dispatchAtPath(registry, {
        slot: "keyInput",
        path: props.path,
        schema: props.schema ?? { type: "object" },
        mode: props.mode,
      }),
    [registry, props.path, props.schema, props.mode],
  );

  const effectiveUiOptions = useMemo(
    () =>
      entry?.defaultOptions || props.uiOptions
        ? { ...(entry?.defaultOptions ?? {}), ...(props.uiOptions ?? {}) }
        : undefined,
    [entry?.defaultOptions, props.uiOptions],
  );

  if (!entry) return null;

  const ctx: KeyInputContext = {
    modelValue: props.modelValue,
    path: props.path,
    mode: props.mode,
    existingKeys: props.existingKeys,
    disabled: props.disabled,
    placeholder: props.placeholder,
    uiOptions: effectiveUiOptions,
    title: props.title,
    description: props.description,
    onUpdate: props.onUpdate,
    onUpdateMeta: props.onUpdateMeta,
    onCommit: props.onCommit,
    onCancel: props.onCancel,
  };

  return createElement(entry.renderer, ctx as never);
};

export default KeyInputField;
