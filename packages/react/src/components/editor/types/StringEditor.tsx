import {
  isBooleanSchema,
  type JSONSchema,
  type ObjectJSONSchema,
  resolveStringFormats,
  type Translation,
  type ValidationTreeNode,
  withObjectSchema,
} from "@jse/core";
import { type FC, useId, useMemo } from "react";
import { useEditorRenderers } from "../../../hooks/useEditorRenderers.ts";
import { useTranslation } from "../../../hooks/useTranslation.ts";
import { StringFormatField } from "../../fallbacks/StringFormatField.tsx";
import { JseInput } from "../../primitives/JseInput.tsx";
import { JseNumberInput } from "../../primitives/JseNumberInput.tsx";

type StringProperty = "minLength" | "maxLength" | "pattern" | "format";

const FORMAT_LABEL_KEYS: Record<string, keyof Translation> = {
  "date-time": "stringFormatDateTime",
  date: "stringFormatDate",
  time: "stringFormatTime",
  email: "stringFormatEmail",
  uri: "stringFormatUri",
  uuid: "stringFormatUuid",
  hostname: "stringFormatHostname",
  ipv4: "stringFormatIpv4",
  ipv6: "stringFormatIpv6",
};

export type StringEditorProps = {
  schema: JSONSchema;
  path: string[];
  readOnly?: boolean;
  validationNode?: ValidationTreeNode;
  depth?: number;
  onChange?: (schema: ObjectJSONSchema) => void;
};

export const StringEditor: FC<StringEditorProps> = ({
  schema,
  path,
  readOnly = false,
  validationNode,
  onChange,
}) => {
  const t = useTranslation();
  const registry = useEditorRenderers();
  const minLengthId = useId();
  const maxLengthId = useId();
  const patternId = useId();

  const minLength = withObjectSchema(schema, (s) => s.minLength ?? null, null);
  const maxLength = withObjectSchema(schema, (s) => s.maxLength ?? null, null);
  const pattern = withObjectSchema(schema, (s) => s.pattern ?? "", "");
  const format = withObjectSchema(schema, (s) => s.format || "none", "none");

  const handleValidationChange = (property: StringProperty, value: unknown) => {
    const baseSchema: Record<string, unknown> = isBooleanSchema(schema)
      ? { type: "string" }
      : JSON.parse(JSON.stringify(schema));

    if (value === undefined) {
      delete baseSchema[property];
    } else {
      baseSchema[property] = value;
    }

    onChange?.({
      ...baseSchema,
      type: "string",
    } as ObjectJSONSchema);
  };

  const handleFormatUpdate = (next: string) => {
    handleValidationChange("format", next === "none" || !next ? undefined : next);
  };

  const minMaxError = validationNode?.validation.errors?.find((err) => err.path[0] === "length")
    ?.message;
  const minLengthError = validationNode?.validation.errors?.find(
    (err) => err.path[0] === "minLength",
  )?.message;
  const maxLengthError = validationNode?.validation.errors?.find(
    (err) => err.path[0] === "maxLength",
  )?.message;

  const formatLabel = (value: string): string => {
    const key = FORMAT_LABEL_KEYS[value];
    return key ? String(t[key]) : value;
  };

  const formatOptions = useMemo(() => {
    const values = resolveStringFormats(registry.stringFormats);
    const options = [
      { label: t.stringFormatNone, value: "none" },
      ...values.map((value) => ({ label: formatLabel(value), value })),
    ];
    if (format !== "none" && !options.some((opt) => opt.value === format)) {
      options.push({ label: formatLabel(format), value: format });
    }
    return options;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registry.stringFormats, t, format]);

  const hasAnyConstraint =
    minLength !== null || maxLength !== null || pattern !== "" || format !== "none";

  return (
    <div className="jse-stack">
      {readOnly && !hasAnyConstraint ? (
        <p className="jse-muted" style={{ fontStyle: "italic", margin: 0 }}>
          {t.stringNoConstraint}
        </p>
      ) : null}

      {!readOnly || minLength !== null || maxLength !== null ? (
        <div className="jse-grid-2">
          {!readOnly || minLength !== null ? (
            <div className="jse-field">
              <label htmlFor={minLengthId} className="jse-label">
                {t.stringMinimumLengthLabel}
              </label>
              <JseNumberInput
                id={minLengthId}
                modelValue={minLength}
                placeholder={t.stringMinimumLengthPlaceholder}
                min={0}
                step={1}
                disabled={readOnly}
                invalid={!!minMaxError || !!minLengthError}
                onUpdateModelValue={(v) => handleValidationChange("minLength", v ?? undefined)}
              />
            </div>
          ) : null}

          {!readOnly || maxLength !== null ? (
            <div className="jse-field">
              <label htmlFor={maxLengthId} className="jse-label">
                {t.stringMaximumLengthLabel}
              </label>
              <JseNumberInput
                id={maxLengthId}
                modelValue={maxLength}
                placeholder={t.stringMaximumLengthPlaceholder}
                min={0}
                step={1}
                disabled={readOnly}
                invalid={!!minMaxError || !!maxLengthError}
                onUpdateModelValue={(v) => handleValidationChange("maxLength", v ?? undefined)}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {minMaxError || minLengthError || maxLengthError ? (
        <div className="jse-error">
          {[minMaxError, minLengthError, maxLengthError].filter(Boolean).join(" ")}
        </div>
      ) : null}

      {!readOnly || pattern !== "" ? (
        <div className="jse-field">
          <label htmlFor={patternId} className="jse-label">
            {t.stringPatternLabel}
          </label>
          <JseInput
            id={patternId}
            modelValue={pattern}
            placeholder={t.stringPatternPlaceholder}
            disabled={readOnly}
            onUpdateModelValue={(v) => handleValidationChange("pattern", v || undefined)}
          />
        </div>
      ) : null}

      {!readOnly || format !== "none" ? (
        <StringFormatField
          modelValue={format}
          options={formatOptions}
          path={path}
          schema={schema}
          readOnly={readOnly}
          onUpdate={handleFormatUpdate}
        />
      ) : null}
    </div>
  );
};

export default StringEditor;
