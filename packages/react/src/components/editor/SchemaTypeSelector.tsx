import { type EditorFieldType, listEditorFieldTypes } from "@jse-editor/core";
import { type FC, useMemo } from "react";
import { useEditorRenderers } from "../../hooks/useEditorRenderers.ts";
import { useTranslation } from "../../hooks/useTranslation.ts";

interface TypeOption {
  id: EditorFieldType;
  label: string;
  description: string;
}

export type SchemaTypeSelectorProps = {
  modelValue: EditorFieldType;
  onUpdateModelValue?: (value: EditorFieldType) => void;
};

export const SchemaTypeSelector: FC<SchemaTypeSelectorProps> = ({
  modelValue,
  onUpdateModelValue,
}) => {
  const t = useTranslation();
  const registry = useEditorRenderers();

  const labelFor = (id: EditorFieldType): { label: string; description: string } => {
    switch (id) {
      case "string":
        return { label: t.fieldTypeTextLabel, description: t.fieldTypeTextDescription };
      case "number":
        return {
          label: t.fieldTypeNumberLabel,
          description: t.fieldTypeNumberDescription,
        };
      case "integer":
        return {
          label: t.fieldTypeIntegerLabel,
          description: t.fieldTypeIntegerDescription,
        };
      case "boolean":
        return {
          label: t.fieldTypeBooleanLabel,
          description: t.fieldTypeBooleanDescription,
        };
      case "enum":
        return { label: t.fieldTypeEnumLabel, description: t.fieldTypeEnumDescription };
      case "object":
        return {
          label: t.fieldTypeObjectLabel,
          description: t.fieldTypeObjectDescription,
        };
      case "array":
        return {
          label: t.fieldTypeArrayLabel,
          description: t.fieldTypeArrayDescription,
        };
      case "oneOf":
        return { label: t.fieldTypeOneOfLabel, description: t.fieldTypeOneOfDescription };
      case "anyOf":
        return { label: t.fieldTypeAnyOfLabel, description: t.fieldTypeAnyOfDescription };
      case "allOf":
        return { label: t.fieldTypeAllOfLabel, description: t.fieldTypeAllOfDescription };
      case "ref":
        return { label: t.fieldTypeRefLabel, description: t.fieldTypeRefDescription };
      default:
        return { label: id, description: "" };
    }
  };

  const typeOptions = useMemo<TypeOption[]>(
    () =>
      listEditorFieldTypes({
        enableEnumType: registry.enableEnumType,
        disabledFieldTypes: registry.disabledFieldTypes,
        includeNull: false,
      }).map((id) => ({ id, ...labelFor(id) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [registry.enableEnumType, registry.disabledFieldTypes, t],
  );

  return (
    <div className="jse-type-grid" role="radiogroup">
      {typeOptions.map((type) => (
        <button
          key={type.id}
          type="button"
          role="radio"
          aria-checked={modelValue === type.id}
          title={type.description}
          className={`jse-type-card${modelValue === type.id ? " jse-type-card-active" : ""}`}
          data-jse-selector-type={type.id}
          onClick={() => onUpdateModelValue?.(type.id)}
        >
          <span className="jse-type-card-title">{type.label}</span>
        </button>
      ))}
    </div>
  );
};

export default SchemaTypeSelector;
