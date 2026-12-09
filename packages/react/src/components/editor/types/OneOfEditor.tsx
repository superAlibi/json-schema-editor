import {
  buildOneOfSchema,
  getOneOfValueType,
  isBooleanSchema,
  type JSONSchema,
  normalizeOneOfOptions,
  type ObjectJSONSchema,
  type OneOfOption,
  type OneOfValueType,
  readOneOfOptions,
  type ValidationTreeNode,
} from "@jse/core";
import { type FC, useId, useMemo } from "react";
import { useTranslation } from "../../../hooks/useTranslation.ts";
import { DefaultOneOfInput } from "../../fallbacks/DefaultOneOfInput.tsx";
import { JseSelect } from "../../primitives/JseSelect.tsx";

export type OneOfEditorProps = {
  schema: JSONSchema;
  path: string[];
  readOnly?: boolean;
  validationNode?: ValidationTreeNode;
  depth?: number;
  onChange?: (schema: ObjectJSONSchema) => void;
};

export const OneOfEditor: FC<OneOfEditorProps> = ({
  schema,
  path,
  readOnly = false,
  onChange,
}) => {
  const t = useTranslation();
  const valueTypeId = useId();

  const valueType = getOneOfValueType(schema);
  const oneOfOptions = readOneOfOptions(schema);

  const valueTypeOptions = useMemo(
    () => [
      { label: t.oneOfValueTypeString, value: "string" },
      { label: t.oneOfValueTypeNumber, value: "number" },
      { label: t.oneOfValueTypeInteger, value: "integer" },
      { label: t.oneOfValueTypeMixed, value: "mixed" },
    ],
    [t],
  );

  const buildSchema = (nextType: OneOfValueType, nextOptions: OneOfOption[]): ObjectJSONSchema => {
    const description = isBooleanSchema(schema)
      ? undefined
      : (schema as ObjectJSONSchema).description;
    return buildOneOfSchema(nextOptions, nextType, {
      ...(description ? { description } : {}),
    });
  };

  const handleValueTypeChange = (raw: string) => {
    const nextType = raw as OneOfValueType;
    const coerced = normalizeOneOfOptions(oneOfOptions, nextType);
    onChange?.(buildSchema(nextType, coerced));
  };

  const handleBatchOneOfUpdate = (newOptions: OneOfOption[] | undefined) => {
    const normalized = newOptions ? normalizeOneOfOptions(newOptions, valueType) : [];
    onChange?.(buildSchema(valueType, normalized));
  };

  return (
    <div className="jse-stack" data-jse-editor="oneof">
      {readOnly && oneOfOptions.length === 0 ? (
        <p className="jse-muted" style={{ fontStyle: "italic", margin: 0 }}>
          {t.oneOfNoConstraint}
        </p>
      ) : null}

      {!readOnly ? (
        <div className="jse-field">
          <label htmlFor={valueTypeId} className="jse-label">
            {t.oneOfValueTypeLabel}
          </label>
          <JseSelect
            id={valueTypeId}
            modelValue={valueType}
            options={valueTypeOptions}
            disabled={readOnly}
            onUpdateModelValue={handleValueTypeChange}
          />
        </div>
      ) : null}

      {!readOnly || oneOfOptions.length > 0 ? (
        <div className="jse-field">
          <span className="jse-label">{t.oneOfAllowedValuesLabel}</span>
          <DefaultOneOfInput
            options={oneOfOptions}
            valueType={valueType}
            path={path}
            schema={schema}
            readOnly={readOnly}
            onUpdate={handleBatchOneOfUpdate}
          />
        </div>
      ) : null}
    </div>
  );
};

export default OneOfEditor;
