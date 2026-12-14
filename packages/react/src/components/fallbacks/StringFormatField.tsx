import type { JSONSchema } from "@jse-editor/core";
import type { StringFormatContext } from "@jse-editor/ui-schema";
import { createElement, type FC, useMemo } from "react";
import { dispatchAtPath, useEditorRenderers } from "../../hooks/useEditorRenderers.ts";

export type StringFormatFieldProps = {
  modelValue: string;
  options: Array<{ label: string; value: string }>;
  path: string[];
  schema: JSONSchema;
  readOnly?: boolean;
  onUpdate: (nextFormat: string) => void;
};

export const StringFormatField: FC<StringFormatFieldProps> = ({
  modelValue,
  options,
  path,
  schema,
  readOnly = false,
  onUpdate,
}) => {
  const registry = useEditorRenderers();
  const entry = useMemo(
    () =>
      dispatchAtPath(registry, {
        slot: "stringFormat",
        path,
        schema,
        fieldType: "string",
      }),
    [registry, path, schema],
  );

  const ctx = useMemo<StringFormatContext>(
    () => ({
      modelValue,
      options,
      path,
      schema,
      readOnly,
      uiOptions: entry?.defaultOptions,
      onUpdate,
    }),
    [modelValue, options, path, schema, readOnly, entry?.defaultOptions, onUpdate],
  );

  if (!entry) return null;
  return createElement(entry.renderer, {
    ...ctx,
    "data-jse-string-format-slot": "",
    "data-jse-renderer": entry.name,
  } as never);
};

export default StringFormatField;
