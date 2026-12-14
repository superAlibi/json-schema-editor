import {
  buildValidationTree,
  getSchemaProperties,
  type JSONSchema,
  type ValidationTreeNode,
} from "@jse-editor/core";
import { type FC, useMemo } from "react";
import { useSchemaSnapshot, useSchemaStore } from "../../hooks/useSchemaStore.ts";
import { useTranslation } from "../../hooks/useTranslation.ts";
import { SchemaPropertyEditor } from "./SchemaPropertyEditor.tsx";

export type SchemaFieldListProps = {
  readOnly?: boolean;
  validationNode?: ValidationTreeNode;
};

export const SchemaFieldList: FC<SchemaFieldListProps> = ({
  readOnly = false,
  validationNode,
}) => {
  const store = useSchemaStore();
  const snapshot = useSchemaSnapshot(store);
  const t = useTranslation();

  const properties = useMemo(() => getSchemaProperties(snapshot), [snapshot]);

  const rootValidationNode = useMemo<ValidationTreeNode>(() => {
    if (validationNode) return validationNode;
    return buildValidationTree(snapshot as JSONSchema, t);
  }, [validationNode, snapshot, t]);

  return (
    <div className="jse-stack">
      {properties.map((property) => (
        <SchemaPropertyEditor
          key={property.name}
          readOnly={readOnly}
          path={[]}
          name={property.name}
          schema={property.schema}
          required={property.required}
          validationNode={rootValidationNode.children[property.name]}
          depth={0}
        />
      ))}
    </div>
  );
};

export default SchemaFieldList;
