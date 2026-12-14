import type { JSONSchema } from "@jse-editor/core";
import type { RequiredToggleContext } from "@jse-editor/ui-schema";
import { createElement, type FC, useMemo } from "react";
import { dispatchAtPath, useEditorRenderers } from "../../hooks/useEditorRenderers.ts";

export type RequiredToggleFieldProps = {
  required: boolean;
  path: string[];
  readOnly?: boolean;
  schema?: JSONSchema;
  onToggle: () => void;
};

export const RequiredToggleField: FC<RequiredToggleFieldProps> = ({
  required,
  path,
  readOnly = false,
  schema,
  onToggle,
}) => {
  const registry = useEditorRenderers();
  const entry = useMemo(
    () =>
      dispatchAtPath(registry, {
        slot: "requiredToggle",
        path,
        schema: schema ?? { type: "object" },
      }),
    [registry, path, schema],
  );

  const ctx = useMemo<RequiredToggleContext>(
    () => ({
      required,
      path,
      readOnly,
      uiOptions: entry?.defaultOptions,
      onToggle,
    }),
    [required, path, readOnly, entry?.defaultOptions, onToggle],
  );

  if (!entry) return null;
  return createElement(entry.renderer, ctx as never);
};

export default RequiredToggleField;
