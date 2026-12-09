import {
  convertFieldType,
  deriveEditorFieldType,
  type EditorFieldType,
  getArrayItemsSchema,
  isBooleanSchema,
  type JSONSchema,
  type ObjectJSONSchema,
  type ValidationTreeNode,
  withObjectSchema,
} from "@jse/core";
import { type FC, useId, useMemo } from "react";
import { useEditorRenderers } from "../../../hooks/useEditorRenderers.ts";
import { useTranslation } from "../../../hooks/useTranslation.ts";
import { TypeSelectField } from "../../fallbacks/TypeSelectField.tsx";
import { JseNumberInput } from "../../primitives/JseNumberInput.tsx";
import { JseSwitch } from "../../primitives/JseSwitch.tsx";
import { TypeEditor } from "../TypeEditor.tsx";

export type ArrayEditorProps = {
  schema: JSONSchema;
  path: string[];
  readOnly?: boolean;
  validationNode?: ValidationTreeNode;
  depth?: number;
  onChange?: (schema: ObjectJSONSchema) => void;
};

export const ArrayEditor: FC<ArrayEditorProps> = ({
  schema,
  path,
  readOnly = false,
  validationNode,
  depth = 0,
  onChange,
}) => {
  const t = useTranslation();
  const registry = useEditorRenderers();

  const minItemsId = useId();
  const maxItemsId = useId();
  const uniqueItemsId = useId();

  const minItems = withObjectSchema(schema, (s) => s.minItems ?? null, null);
  const maxItems = withObjectSchema(schema, (s) => s.maxItems ?? null, null);
  const uniqueItems = withObjectSchema(schema, (s) => Boolean(s.uniqueItems), false);

  const itemsSchema = useMemo<JSONSchema>(
    () => getArrayItemsSchema(schema) || { type: "string" },
    [schema],
  );

  const itemType = deriveEditorFieldType(itemsSchema, registry.enableEnumType);

  const emitArrayPatch = (patch: Partial<ObjectJSONSchema>) => {
    const base: Record<string, unknown> = isBooleanSchema(schema)
      ? {}
      : JSON.parse(JSON.stringify(schema));

    const next: Record<string, unknown> = {
      ...base,
      type: "array",
      items: base.items ?? itemsSchema,
      ...patch,
    };

    for (const key of Object.keys(next)) {
      if (next[key] === undefined) delete next[key];
    }

    onChange?.(next as ObjectJSONSchema);
  };

  const handleItemSchemaChange = (updatedItemSchema: ObjectJSONSchema) => {
    emitArrayPatch({ items: updatedItemSchema });
  };

  const handleItemTypeChange = (newType: EditorFieldType) => {
    const nextItem = convertFieldType(itemsSchema, newType);
    handleItemSchemaChange(nextItem);
  };

  const minMaxError = validationNode?.validation.errors?.find((err) => err.path[0] === "minmax")
    ?.message;
  const minItemsError = validationNode?.validation.errors?.find(
    (err) => err.path[0] === "minItems",
  )?.message;
  const maxItemsError = validationNode?.validation.errors?.find(
    (err) => err.path[0] === "maxItems",
  )?.message;

  return (
    <div className="jse-stack">
      {!readOnly || minItems !== null || maxItems !== null ? (
        <div className="jse-grid-2">
          {!readOnly || minItems !== null ? (
            <div className="jse-field">
              <label htmlFor={minItemsId} className="jse-label">
                {t.arrayMinimumLabel}
              </label>
              <JseNumberInput
                id={minItemsId}
                modelValue={minItems}
                placeholder={t.arrayMinimumPlaceholder}
                min={0}
                step={1}
                disabled={readOnly}
                invalid={!!minMaxError || !!minItemsError}
                onUpdateModelValue={(v) => emitArrayPatch({ minItems: v ?? undefined })}
              />
            </div>
          ) : null}
          {!readOnly || maxItems !== null ? (
            <div className="jse-field">
              <label htmlFor={maxItemsId} className="jse-label">
                {t.arrayMaximumLabel}
              </label>
              <JseNumberInput
                id={maxItemsId}
                modelValue={maxItems}
                placeholder={t.arrayMaximumPlaceholder}
                min={0}
                step={1}
                disabled={readOnly}
                invalid={!!minMaxError || !!maxItemsError}
                onUpdateModelValue={(v) => emitArrayPatch({ maxItems: v ?? undefined })}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {minMaxError || minItemsError || maxItemsError ? (
        <div className="jse-error">
          {[minMaxError, minItemsError, maxItemsError].filter(Boolean).join(" ")}
        </div>
      ) : null}

      {!readOnly || uniqueItems ? (
        <div className="jse-row-gap">
          <JseSwitch
            id={uniqueItemsId}
            modelValue={uniqueItems}
            disabled={readOnly}
            onUpdateModelValue={(checked) =>
              emitArrayPatch({ uniqueItems: checked || undefined })
            }
          />
          <label
            htmlFor={uniqueItemsId}
            className="jse-label"
            style={{ fontWeight: 400, cursor: "pointer" }}
          >
            {t.arrayForceUniqueItemsLabel}
          </label>
        </div>
      ) : null}

      <div className="jse-stack jse-section-divider">
        <div className="jse-row-gap" style={{ justifyContent: "space-between" }}>
          <span className="jse-label">{t.arrayItemTypeLabel}</span>
          <TypeSelectField
            readOnly={readOnly}
            modelValue={itemType}
            path={[...path, "items"]}
            onUpdateModelValue={handleItemTypeChange}
          />
        </div>
        <TypeEditor
          readOnly={readOnly}
          schema={itemsSchema}
          path={path}
          validationNode={validationNode?.children.items}
          depth={depth + 1}
          onChange={handleItemSchemaChange}
        />
      </div>
    </div>
  );
};

export default ArrayEditor;
