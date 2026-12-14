import {
  deriveEditorFieldType,
  type JSONSchema,
  type ObjectJSONSchema,
  type ValidationTreeNode,
} from "@jse-editor/core";
import { createElement, type FC, useMemo } from "react";
import { resolveTypePanelEntry, useEditorRenderers } from "../../hooks/useEditorRenderers.ts";

export type TypeEditorProps = {
  schema: JSONSchema;
  path: string[];
  readOnly?: boolean;
  validationNode?: ValidationTreeNode;
  depth?: number;
  onChange?: (schema: ObjectJSONSchema) => void;
};

export const TypeEditor: FC<TypeEditorProps> = ({
  schema,
  path,
  readOnly = false,
  validationNode,
  depth = 0,
  onChange,
}) => {
  const registry = useEditorRenderers();

  const resolvedType = deriveEditorFieldType(schema, registry.enableEnumType);

  const entry = useMemo(
    () =>
      resolveTypePanelEntry(registry, {
        path,
        schema,
        fieldType: resolvedType,
      }),
    [registry, path, schema, resolvedType],
  );

  const combinatorProp =
    resolvedType === "oneOf" || resolvedType === "anyOf" || resolvedType === "allOf"
      ? resolvedType
      : undefined;

  if (!entry) return null;

  return (
    <div data-jse-type-panel="" data-jse-renderer={entry.name}>
      {createElement(entry.renderer, {
        readOnly,
        schema,
        path,
        validationNode,
        depth,
        integer: resolvedType === "integer",
        combinator: combinatorProp,
        uiOptions: entry.defaultOptions,
        onChange,
      } as never)}
    </div>
  );
};

export default TypeEditor;
