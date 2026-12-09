import {
  type JSONSchema,
  type SchemaValidator,
  type ValidationResult,
  validateJson,
} from "@jse/core";
import { type FC, useMemo, useState } from "react";
import { useTranslation } from "../../hooks/useTranslation.ts";
import { JseButton } from "../primitives/JseButton.tsx";
import { JseDialog } from "../primitives/JseDialog.tsx";

export type JsonValidatorProps = {
  visible: boolean;
  schema: JSONSchema;
  validator?: SchemaValidator;
  onUpdateVisible?: (visible: boolean) => void;
};

export const JsonValidator: FC<JsonValidatorProps> = ({
  visible,
  schema,
  validator,
  onUpdateVisible,
}) => {
  const t = useTranslation();
  const [jsonInput, setJsonInput] = useState("");

  const result = useMemo<ValidationResult | null>(() => {
    if (!jsonInput.trim()) return null;
    return validator
      ? validator.validate(jsonInput, schema)
      : validateJson(jsonInput, schema);
  }, [jsonInput, schema, validator]);

  return (
    <JseDialog
      visible={visible}
      title={t.validatorTitle}
      description={t.validatorDescription}
      onUpdateVisible={onUpdateVisible}
    >
      <div className="jse-stack">
        <textarea
          value={jsonInput}
          onChange={(event) => setJsonInput(event.target.value)}
          className="jse-input"
          rows={10}
          style={{ height: "auto", fontFamily: "var(--jse-font-mono)", padding: "0.625rem" }}
          placeholder='{"name": "Ada"}'
        />

        {result ? (
          <div>
            {result.valid ? (
              <p
                style={{
                  color: "var(--jse-success)",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  margin: 0,
                }}
              >
                {t.validatorValid}
              </p>
            ) : (
              <div className="jse-stack">
                <p className="jse-error" style={{ fontWeight: 600, margin: 0 }}>
                  {t.validatorErrorSchemaValidation} ({result.errors?.length ?? 0})
                </p>
                <ul
                  style={{
                    margin: 0,
                    paddingLeft: "1.25rem",
                    fontSize: "0.8125rem",
                    color: "var(--jse-danger)",
                  }}
                >
                  {(result.errors ?? []).map((err, idx) => (
                    <li key={idx}>
                      <code>{err.path}</code>: {err.message}
                      {err.line ? ` (L${err.line})` : null}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : null}

        <div className="jse-dialog-footer">
          <JseButton
            type="button"
            variant="secondary"
            onClick={() => onUpdateVisible?.(false)}
          >
            {t.inferrerCancel}
          </JseButton>
        </div>
      </div>
    </JseDialog>
  );
};

export default JsonValidator;
