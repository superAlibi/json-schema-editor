import { type EditorFieldType, listEditorFieldTypes, type JSONSchema } from "@jse-editor/core";
import { createElement, type FC, useCallback, useMemo } from "react";
import { dispatchAtPath, useEditorRenderers } from "../../hooks/useEditorRenderers.ts";

export type TypeSelectFieldProps = {
  modelValue: EditorFieldType;
  path: string[];
  readOnly?: boolean;
  schema?: JSONSchema;
  onUpdateModelValue?: (value: EditorFieldType) => void;
};

export const TypeSelectField: FC<TypeSelectFieldProps> = ({
  modelValue,
  path,
  readOnly = false,
  schema,
  onUpdateModelValue,
}) => {
  const registry = useEditorRenderers();
  const entry = useMemo(
    () =>
      dispatchAtPath(registry, {
        slot: "typeSelector",
        path,
        schema: schema ?? { type: "object" },
        fieldType: modelValue,
      }),
    [registry, path, schema, modelValue],
  );

  const typeOptions = useMemo(
    () =>
      listEditorFieldTypes({
        enableEnumType: registry.enableEnumType,
        disabledFieldTypes: registry.disabledFieldTypes,
        includeNull: true,
      }),
    [registry.enableEnumType, registry.disabledFieldTypes],
  );

  const handleUpdate = useCallback(
    (nextType: EditorFieldType) => {
      onUpdateModelValue?.(nextType);
    },
    [onUpdateModelValue],
  );

  if (!entry) return null;
  return createElement(entry.renderer, {
    modelValue,
    options: typeOptions,
    path,
    readOnly,
    uiOptions: entry.defaultOptions,
    onUpdate: handleUpdate,
  } as never);
};

export default TypeSelectField;
