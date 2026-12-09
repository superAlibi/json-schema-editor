import {
  isBooleanSchema,
  type JSONSchema,
  type ObjectJSONSchema,
  type ValidationTreeNode,
  withObjectSchema,
} from "@jse/core";
import { type FC, useId } from "react";
import { useTranslation } from "../../../hooks/useTranslation.ts";
import { JseNumberInput } from "../../primitives/JseNumberInput.tsx";

type NumberProperty =
  | "minimum"
  | "maximum"
  | "exclusiveMinimum"
  | "exclusiveMaximum"
  | "multipleOf";

export type NumberEditorProps = {
  schema: JSONSchema;
  path: string[];
  readOnly?: boolean;
  validationNode?: ValidationTreeNode;
  depth?: number;
  integer?: boolean;
  onChange?: (schema: ObjectJSONSchema) => void;
};

export const NumberEditor: FC<NumberEditorProps> = ({
  schema,
  readOnly = false,
  validationNode,
  integer = false,
  onChange,
}) => {
  const t = useTranslation();
  const minimumId = useId();
  const maximumId = useId();
  const exclusiveMinId = useId();
  const exclusiveMaxId = useId();
  const multipleOfId = useId();

  const minimum = withObjectSchema(schema, (s) => s.minimum ?? null, null);
  const maximum = withObjectSchema(schema, (s) => s.maximum ?? null, null);
  const exclusiveMinimum = withObjectSchema(schema, (s) => s.exclusiveMinimum ?? null, null);
  const exclusiveMaximum = withObjectSchema(schema, (s) => s.exclusiveMaximum ?? null, null);
  const multipleOf = withObjectSchema(schema, (s) => s.multipleOf ?? null, null);

  const handleValidationChange = (property: NumberProperty, value: unknown) => {
    const baseSchema: Record<string, unknown> = isBooleanSchema(schema)
      ? { type: integer ? "integer" : "number" }
      : JSON.parse(JSON.stringify(schema));

    if (value === undefined) {
      delete baseSchema[property];
    } else {
      baseSchema[property] = value;
    }

    onChange?.({
      ...baseSchema,
      type: integer ? "integer" : "number",
    } as ObjectJSONSchema);
  };

  const minMaxError = validationNode?.validation.errors?.find((err) => err.path[0] === "minMax")
    ?.message;
  const redundantMinError = validationNode?.validation.errors?.find(
    (err) => err.path[0] === "redundantMinimum",
  )?.message;
  const redundantMaxError = validationNode?.validation.errors?.find(
    (err) => err.path[0] === "redundantMaximum",
  )?.message;
  const multipleOfError = validationNode?.validation.errors?.find(
    (err) => err.path[0] === "multipleOf",
  )?.message;

  const hasConstraint =
    minimum !== null ||
    maximum !== null ||
    exclusiveMinimum !== null ||
    exclusiveMaximum !== null ||
    multipleOf !== null;

  return (
    <div className="jse-stack">
      {readOnly && !hasConstraint ? (
        <p className="jse-muted" style={{ fontStyle: "italic", margin: 0 }}>
          {t.numberNoConstraint}
        </p>
      ) : null}

      {minMaxError || redundantMinError || redundantMaxError ? (
        <div className="jse-error">
          {[minMaxError, redundantMinError, redundantMaxError].filter(Boolean).join(" ")}
        </div>
      ) : null}

      {!readOnly || minimum !== null || maximum !== null ? (
        <div className="jse-grid-2">
          {!readOnly || minimum !== null ? (
            <div className="jse-field">
              <label htmlFor={minimumId} className="jse-label">
                {t.numberMinimumLabel}
              </label>
              <JseNumberInput
                id={minimumId}
                modelValue={minimum}
                placeholder={t.numberMinimumPlaceholder}
                step={integer ? 1 : "any"}
                disabled={readOnly}
                invalid={minimum !== null && (!!minMaxError || !!redundantMinError)}
                onUpdateModelValue={(v) => handleValidationChange("minimum", v ?? undefined)}
              />
            </div>
          ) : null}

          {!readOnly || maximum !== null ? (
            <div className="jse-field">
              <label htmlFor={maximumId} className="jse-label">
                {t.numberMaximumLabel}
              </label>
              <JseNumberInput
                id={maximumId}
                modelValue={maximum}
                placeholder={t.numberMaximumPlaceholder}
                step={integer ? 1 : "any"}
                disabled={readOnly}
                invalid={maximum !== null && (!!minMaxError || !!redundantMaxError)}
                onUpdateModelValue={(v) => handleValidationChange("maximum", v ?? undefined)}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {!readOnly || exclusiveMinimum !== null || exclusiveMaximum !== null ? (
        <div className="jse-grid-2">
          {!readOnly || exclusiveMinimum !== null ? (
            <div className="jse-field">
              <label htmlFor={exclusiveMinId} className="jse-label">
                {t.numberExclusiveMinimumLabel}
              </label>
              <JseNumberInput
                id={exclusiveMinId}
                modelValue={exclusiveMinimum}
                placeholder={t.numberExclusiveMinimumPlaceholder}
                step={integer ? 1 : "any"}
                disabled={readOnly}
                onUpdateModelValue={(v) =>
                  handleValidationChange("exclusiveMinimum", v ?? undefined)
                }
              />
            </div>
          ) : null}

          {!readOnly || exclusiveMaximum !== null ? (
            <div className="jse-field">
              <label htmlFor={exclusiveMaxId} className="jse-label">
                {t.numberExclusiveMaximumLabel}
              </label>
              <JseNumberInput
                id={exclusiveMaxId}
                modelValue={exclusiveMaximum}
                placeholder={t.numberExclusiveMaximumPlaceholder}
                step={integer ? 1 : "any"}
                disabled={readOnly}
                onUpdateModelValue={(v) =>
                  handleValidationChange("exclusiveMaximum", v ?? undefined)
                }
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {!readOnly || multipleOf !== null ? (
        <div className="jse-field">
          <label htmlFor={multipleOfId} className="jse-label">
            {t.numberMultipleOfLabel}
          </label>
          <JseNumberInput
            id={multipleOfId}
            modelValue={multipleOf}
            placeholder={t.numberMultipleOfPlaceholder}
            min={0}
            step={integer ? 1 : "any"}
            disabled={readOnly}
            invalid={!!multipleOfError}
            onUpdateModelValue={(v) => handleValidationChange("multipleOf", v ?? undefined)}
          />
          {multipleOfError ? <span className="jse-error">{multipleOfError}</span> : null}
        </div>
      ) : null}
    </div>
  );
};

export default NumberEditor;
