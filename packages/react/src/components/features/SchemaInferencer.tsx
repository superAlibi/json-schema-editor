import { createSchemaFromJson, type JSONSchema } from "@jse/core";
import { type FC, useState } from "react";
import { useTranslation } from "../../hooks/useTranslation.ts";
import { JseButton } from "../primitives/JseButton.tsx";
import { JseDialog } from "../primitives/JseDialog.tsx";

export type SchemaInferencerProps = {
  visible: boolean;
  onUpdateVisible?: (visible: boolean) => void;
  onSchemaInferred?: (schema: JSONSchema) => void;
};

export const SchemaInferencer: FC<SchemaInferencerProps> = ({
  visible,
  onUpdateVisible,
  onSchemaInferred,
}) => {
  const t = useTranslation();
  const [jsonInput, setJsonInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    setError(null);
    onUpdateVisible?.(false);
  };

  const handleGenerate = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      const inferred = createSchemaFromJson(parsed);
      setError(null);
      onSchemaInferred?.(inferred);
      onUpdateVisible?.(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.inferrerErrorInvalidJson);
    }
  };

  return (
    <JseDialog
      visible={visible}
      title={t.inferrerTitle}
      description={t.inferrerDescription}
      onUpdateVisible={onUpdateVisible}
    >
      <div className="jse-stack">
        <textarea
          value={jsonInput}
          onChange={(event) => setJsonInput(event.target.value)}
          className="jse-input"
          rows={10}
          style={{ height: "auto", fontFamily: "var(--jse-font-mono)", padding: "0.625rem" }}
          placeholder='{"name": "Ada", "age": 30, "roles": ["admin"]}'
        />
        {error ? (
          <p className="jse-error" style={{ margin: 0 }}>
            {error}
          </p>
        ) : null}

        <div className="jse-dialog-footer">
          <JseButton type="button" variant="secondary" onClick={handleClose}>
            {t.inferrerCancel}
          </JseButton>
          <JseButton
            type="button"
            variant="primary"
            disabled={!jsonInput.trim()}
            onClick={handleGenerate}
          >
            {t.inferrerGenerate}
          </JseButton>
        </div>
      </div>
    </JseDialog>
  );
};

export default SchemaInferencer;
