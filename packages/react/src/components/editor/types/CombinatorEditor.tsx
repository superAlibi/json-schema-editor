import {
  type CombinatorKind,
  convertFieldType,
  DEFAULT_COMBINATOR_SCHEMAS,
  deriveEditorFieldType,
  type EditorFieldType,
  getCombinatorBranches,
  getSchemaDescription,
  isBooleanSchema,
  type JSONSchema,
  type ObjectJSONSchema,
  setCombinatorBranches,
  type ValidationTreeNode,
} from "@jse/core";
import { ChevronDown, ChevronRight, CirclePlus, X } from "lucide-react";
import { type FC, useMemo, useState } from "react";
import { useEditorRenderers } from "../../../hooks/useEditorRenderers.ts";
import { useTranslation } from "../../../hooks/useTranslation.ts";
import { JseButton } from "../../primitives/JseButton.tsx";
import { JseInput } from "../../primitives/JseInput.tsx";
import { TypeDropdown } from "../TypeDropdown.tsx";
import { TypeEditor } from "../TypeEditor.tsx";

export type CombinatorEditorProps = {
  schema: JSONSchema;
  path: string[];
  combinator: CombinatorKind;
  readOnly?: boolean;
  validationNode?: ValidationTreeNode;
  depth?: number;
  onChange?: (schema: ObjectJSONSchema) => void;
};

export const CombinatorEditor: FC<CombinatorEditorProps> = ({
  schema,
  path,
  combinator,
  readOnly = false,
  validationNode,
  depth = 0,
  onChange,
}) => {
  const t = useTranslation();
  const registry = useEditorRenderers();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [descFocusIndex, setDescFocusIndex] = useState<number | null>(null);

  const strings = useMemo(() => {
    switch (combinator) {
      case "anyOf":
        return {
          description: t.anyOfDescription,
          addButton: t.anyOfAddOption,
          removeButton: t.anyOfRemoveOption,
          itemLabel: t.anyOfOptionLabel,
          noItems: t.anyOfNoOptions,
        };
      case "oneOf":
        return {
          description: t.oneOfDescription,
          addButton: t.oneOfAddOption,
          removeButton: t.oneOfRemoveOption,
          itemLabel: t.oneOfOptionLabel,
          noItems: t.oneOfNoOptions,
        };
      case "allOf":
        return {
          description: t.allOfDescription,
          addButton: t.allOfAddSchema,
          removeButton: t.allOfRemoveSchema,
          itemLabel: t.allOfSchemaLabel,
          noItems: t.allOfNoSchemas,
        };
    }
  }, [combinator, t]);

  const branches = getCombinatorBranches(schema, combinator);

  const commitBranches = (next: JSONSchema[]) => {
    onChange?.(setCombinatorBranches(schema, combinator, next));
  };

  const handleAdd = () => {
    const next = [...branches, { type: "string" as const }];
    commitBranches(next);
    setExpandedIndex(next.length - 1);
  };

  const handleRemove = (index: number) => {
    commitBranches(branches.filter((_, i) => i !== index));
    if (expandedIndex === index) setExpandedIndex(null);
  };

  const handleBranchTypeChange = (index: number, newType: EditorFieldType) => {
    const current = branches[index];
    const description = getSchemaDescription(current);
    let updated = convertFieldType(current, newType);
    if (description) updated = { ...updated, description };
    if (newType === "oneOf" || newType === "anyOf" || newType === "allOf") {
      updated = {
        ...DEFAULT_COMBINATOR_SCHEMAS[newType],
        ...(description ? { description } : {}),
      };
    }
    const next = [...branches];
    next[index] = updated;
    commitBranches(next);
  };

  const handleBranchDescriptionChange = (index: number, value: string) => {
    const opt = branches[index];
    const description = value.trim() === "" ? undefined : value.trim();
    let updated: JSONSchema;
    if (isBooleanSchema(opt)) {
      updated = description !== undefined ? { description } : opt;
    } else {
      const base = { ...(opt as ObjectJSONSchema) };
      if (description !== undefined) base.description = description;
      else delete base.description;
      updated = base;
    }
    const next = [...branches];
    next[index] = updated;
    commitBranches(next);
  };

  const handleBranchSchemaChange = (index: number, updated: ObjectJSONSchema) => {
    const next = [...branches];
    next[index] = updated;
    commitBranches(next);
  };

  const branchType = (branch: JSONSchema): EditorFieldType =>
    deriveEditorFieldType(branch, registry.enableEnumType);

  const childPath = (index: number) => [...path, `${combinator}:${index}`];

  return (
    <div className="jse-stack" data-jse-editor={combinator}>
      <p className="jse-muted" style={{ fontStyle: "italic", margin: 0 }}>
        {strings.description}
      </p>

      {branches.length === 0 ? (
        <div className="jse-muted" style={{ fontStyle: "italic" }}>
          {strings.noItems}
        </div>
      ) : (
        <div className="jse-stack">
          {branches.map((branch, index) => (
            <div
              key={`${combinator}-${index}`}
              className="jse-panel"
              style={{ padding: "0.5rem" }}
            >
              <div className="jse-row-gap" style={{ alignItems: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="jse-btn jse-btn-ghost jse-btn-sm"
                  onClick={() =>
                    setExpandedIndex(expandedIndex === index ? null : index)
                  }
                >
                  {expandedIndex === index ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  <span className="jse-muted">
                    {strings.itemLabel} {index + 1}
                  </span>
                </button>

                {!readOnly ? (
                  descFocusIndex === index ? (
                    <JseInput
                      modelValue={getSchemaDescription(branch)}
                      placeholder={t.propertyDescriptionPlaceholder}
                      style={{ flex: 1, minWidth: "10rem" }}
                      onUpdateModelValue={(v) => handleBranchDescriptionChange(index, v)}
                      onBlur={() => setDescFocusIndex(null)}
                    />
                  ) : (
                    <button
                      type="button"
                      className="jse-muted"
                      style={{
                        flex: 1,
                        textAlign: "left",
                        fontStyle: "italic",
                        fontSize: "0.75rem",
                      }}
                      onClick={() => setDescFocusIndex(index)}
                    >
                      {getSchemaDescription(branch) || t.propertyDescriptionButton}
                    </button>
                  )
                ) : getSchemaDescription(branch) ? (
                  <span
                    className="jse-muted"
                    style={{ flex: 1, fontStyle: "italic", fontSize: "0.75rem" }}
                  >
                    {getSchemaDescription(branch)}
                  </span>
                ) : null}

                <TypeDropdown
                  modelValue={branchType(branch)}
                  readOnly={readOnly}
                  onUpdate={(v) => handleBranchTypeChange(index, v)}
                />

                {!readOnly ? (
                  <JseButton
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={strings.removeButton}
                    onClick={() => handleRemove(index)}
                  >
                    <X size={14} />
                  </JseButton>
                ) : null}
              </div>

              {expandedIndex === index ? (
                <div className="jse-stack" style={{ marginTop: "0.5rem" }}>
                  <TypeEditor
                    schema={branch}
                    path={childPath(index)}
                    readOnly={readOnly}
                    validationNode={validationNode?.children?.[`${combinator}:${index}`]}
                    depth={depth + 1}
                    onChange={(updated) => handleBranchSchemaChange(index, updated)}
                  />
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}

      {!readOnly ? (
        <JseButton type="button" variant="secondary" size="sm" onClick={handleAdd}>
          <CirclePlus size={14} />
          {strings.addButton}
        </JseButton>
      ) : null}
    </div>
  );
};

export default CombinatorEditor;
