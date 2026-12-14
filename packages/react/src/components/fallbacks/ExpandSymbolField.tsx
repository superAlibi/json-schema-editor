import type { JSONSchema } from "@jse-editor/core";
import type { ExpandSymbolContext } from "@jse-editor/ui-schema";
import { createElement, type FC, useMemo } from "react";
import { dispatchAtPath, useEditorRenderers } from "../../hooks/useEditorRenderers.ts";

export type ExpandSymbolFieldProps = {
  expanded: boolean;
  canExpand: boolean;
  path: string[];
  readOnly?: boolean;
  schema?: JSONSchema;
  onToggle: () => void;
};

export const ExpandSymbolField: FC<ExpandSymbolFieldProps> = ({
  expanded,
  canExpand,
  path,
  readOnly = false,
  schema,
  onToggle,
}) => {
  const registry = useEditorRenderers();
  const entry = useMemo(
    () =>
      dispatchAtPath(registry, {
        slot: "expandSymbol",
        path,
        schema: schema ?? { type: "object" },
      }),
    [registry, path, schema],
  );

  const ctx = useMemo<ExpandSymbolContext>(
    () => ({
      expanded,
      canExpand,
      path,
      readOnly,
      uiOptions: entry?.defaultOptions,
      onToggle,
    }),
    [expanded, canExpand, path, readOnly, entry?.defaultOptions, onToggle],
  );

  if (!entry) return null;
  return createElement(entry.renderer, ctx as never);
};

export default ExpandSymbolField;
