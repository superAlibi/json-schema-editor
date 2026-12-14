import type { JSONSchema } from "@jse-editor/core";
import type { DeleteButtonContext } from "@jse-editor/ui-schema";
import { createElement, type FC, useMemo } from "react";
import { dispatchAtPath, useEditorRenderers } from "../../hooks/useEditorRenderers.ts";

export type DeleteButtonFieldProps = {
  path: string[];
  readOnly?: boolean;
  schema?: JSONSchema;
  onDelete: () => void;
};

export const DeleteButtonField: FC<DeleteButtonFieldProps> = ({
  path,
  readOnly = false,
  schema,
  onDelete,
}) => {
  const registry = useEditorRenderers();
  const entry = useMemo(
    () =>
      dispatchAtPath(registry, {
        slot: "deleteButton",
        path,
        schema: schema ?? { type: "object" },
      }),
    [registry, path, schema],
  );

  const ctx = useMemo<DeleteButtonContext>(
    () => ({
      path,
      readOnly,
      uiOptions: entry?.defaultOptions,
      onDelete,
    }),
    [path, readOnly, entry?.defaultOptions, onDelete],
  );

  if (!entry) return null;
  return createElement(entry.renderer, ctx as never);
};

export default DeleteButtonField;
