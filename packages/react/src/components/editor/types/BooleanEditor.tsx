import {
  type JSONSchema,
  type ObjectJSONSchema,
  type ValidationTreeNode,
  withObjectSchema,
} from "@jse/core";
import { type FC, useId } from "react";
import { useTranslation } from "../../../hooks/useTranslation.ts";
import { JseSwitch } from "../../primitives/JseSwitch.tsx";

export type BooleanEditorProps = {
  schema: JSONSchema;
  path: string[];
  readOnly?: boolean;
  validationNode?: ValidationTreeNode;
  depth?: number;
  onChange?: (schema: ObjectJSONSchema) => void;
};

export const BooleanEditor: FC<BooleanEditorProps> = ({
  schema,
  readOnly = false,
  onChange,
}) => {
  const t = useTranslation();
  const allowTrueId = useId();
  const allowFalseId = useId();

  const allowedConsts = withObjectSchema(
    schema,
    (s) => {
      if (Array.isArray(s.oneOf)) {
        return s.oneOf
          .filter((branch) => typeof branch === "object" && branch !== null && "const" in branch)
          .map((branch) => (branch as ObjectJSONSchema).const as boolean);
      }
      if (Array.isArray(s.enum)) return s.enum as boolean[];
      return null;
    },
    null,
  );

  const hasRestrictions = Array.isArray(allowedConsts);
  const allowsTrue = !hasRestrictions || Boolean(allowedConsts?.includes(true));
  const allowsFalse = !hasRestrictions || Boolean(allowedConsts?.includes(false));

  const handleAllowedChange = (value: boolean, allowed: boolean) => {
    let nextConsts: boolean[] | undefined;

    if (allowed) {
      if (!hasRestrictions) return;
      if (allowedConsts?.includes(value)) return;
      nextConsts = allowedConsts ? [...allowedConsts, value] : [value];
      if (nextConsts.includes(true) && nextConsts.includes(false)) {
        nextConsts = undefined;
      }
    } else {
      if (hasRestrictions && !allowedConsts?.includes(value)) return;
      nextConsts = [!value];
    }

    if (nextConsts) {
      onChange?.({
        type: "boolean",
        oneOf: nextConsts.map((constValue) => ({
          const: constValue,
          title: String(constValue),
        })),
      });
    } else {
      onChange?.({ type: "boolean" });
    }
  };

  return (
    <div className="jse-stack">
      {readOnly && !hasRestrictions ? (
        <p className="jse-muted" style={{ fontStyle: "italic", margin: 0 }}>
          {t.booleanNoConstraint}
        </p>
      ) : null}
      {!readOnly || !allowsTrue || !allowsFalse ? (
        <div className="jse-stack">
          <span className="jse-label">{t.booleanAllowedValuesLabel}</span>
          <div className="jse-row-gap">
            <JseSwitch
              id={allowTrueId}
              modelValue={allowsTrue}
              disabled={readOnly}
              onUpdateModelValue={(checked) => handleAllowedChange(true, checked)}
            />
            <label
              htmlFor={allowTrueId}
              className="jse-label"
              style={{ fontWeight: 400, cursor: "pointer" }}
            >
              {t.booleanAllowTrueLabel}
            </label>
          </div>
          <div className="jse-row-gap">
            <JseSwitch
              id={allowFalseId}
              modelValue={allowsFalse}
              disabled={readOnly}
              onUpdateModelValue={(checked) => handleAllowedChange(false, checked)}
            />
            <label
              htmlFor={allowFalseId}
              className="jse-label"
              style={{ fontWeight: 400, cursor: "pointer" }}
            >
              {t.booleanAllowFalseLabel}
            </label>
          </div>
          {!allowsTrue && !allowsFalse ? (
            <p className="jse-error" style={{ margin: 0 }}>
              {t.booleanNeitherWarning}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default BooleanEditor;
