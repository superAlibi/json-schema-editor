import {
  isObjectSchema,
  type JSONSchema,
  type ObjectJSONSchema,
  type ValidationTreeNode,
} from "@jse/core";
import { type FC, useId } from "react";
import { useTranslation } from "../../../hooks/useTranslation.ts";
import { JseInput } from "../../primitives/JseInput.tsx";

export type RefEditorProps = {
  schema: JSONSchema;
  path: string[];
  readOnly?: boolean;
  validationNode?: ValidationTreeNode;
  depth?: number;
  onChange?: (schema: ObjectJSONSchema) => void;
};

export const RefEditor: FC<RefEditorProps> = ({ schema, readOnly = false, onChange }) => {
  const t = useTranslation();
  const refId = useId();

  const refValue =
    isObjectSchema(schema) && typeof schema.$ref === "string" ? schema.$ref : "";

  const handleRefChange = (value: string) => {
    const base = isObjectSchema(schema) ? { ...schema } : ({} as ObjectJSONSchema);
    delete base.type;
    delete base.oneOf;
    delete base.anyOf;
    delete base.allOf;
    delete base.enum;
    delete base.items;
    delete base.properties;
    onChange?.({
      ...base,
      $ref: value,
    });
  };

  return (
    <div className="jse-stack" data-jse-editor="ref">
      <div className="jse-field">
        <label className="jse-label" htmlFor={refId}>
          {t.refTargetLabel}
        </label>
        <JseInput
          id={refId}
          modelValue={refValue}
          placeholder={t.refTargetPlaceholder}
          disabled={readOnly}
          onUpdateModelValue={handleRefChange}
        />
      </div>
    </div>
  );
};

export default RefEditor;
