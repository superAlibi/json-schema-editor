import {
  getSchemaProperties,
  isBooleanSchema,
  type JSONSchema,
  type ValidationTreeNode,
} from "@jse/core";
import { type FC, useMemo } from "react";
import { useSchemaStore } from "../../../hooks/useSchemaStore.ts";
import { useTranslation } from "../../../hooks/useTranslation.ts";
import { JseButton } from "../../primitives/JseButton.tsx";
import { AddFieldButton } from "../AddFieldButton.tsx";
import { SchemaPropertyEditor } from "../SchemaPropertyEditor.tsx";

export type ObjectEditorProps = {
  schema: JSONSchema;
  path: string[];
  readOnly?: boolean;
  validationNode?: ValidationTreeNode;
  depth?: number;
};

export const ObjectEditor: FC<ObjectEditorProps> = ({
  schema,
  path,
  readOnly = false,
  validationNode,
  depth = 0,
}) => {
  const store = useSchemaStore();
  const t = useTranslation();

  const properties = useMemo(() => getSchemaProperties(schema), [schema]);

  const isAdditionalPropertiesForbidden = useMemo(() => {
    if (isBooleanSchema(schema)) return false;
    return schema.additionalProperties === false;
  }, [schema]);

  const handleAdditionalPropertiesToggle = () => {
    const current = store.getAtPath(path);
    if (!current || isBooleanSchema(current)) return;

    const plain = JSON.parse(JSON.stringify(current));
    const target =
      plain.type === "array" && plain.items && typeof plain.items === "object"
        ? plain.items
        : plain;

    if (target.additionalProperties !== false) {
      target.additionalProperties = false;
    } else {
      delete target.additionalProperties;
    }

    if (path.length > 0) {
      const parentPath = path.slice(0, -1);
      const propertyName = path[path.length - 1];
      store.updateProperty(parentPath, propertyName, plain);
    } else {
      store.replaceSchema(plain);
    }
  };

  return (
    <div className="jse-stack">
      {properties.length > 0 ? (
        <div>
          {properties.map((property) => (
            <SchemaPropertyEditor
              key={property.name}
              readOnly={readOnly}
              path={path}
              name={property.name}
              schema={property.schema}
              required={property.required}
              validationNode={validationNode?.children[property.name]}
              depth={depth}
            />
          ))}
        </div>
      ) : (
        <div
          className="jse-muted"
          style={{ fontStyle: "italic", textAlign: "center", padding: "0.75rem" }}
        >
          {t.objectPropertiesNone}
        </div>
      )}

      {!readOnly ? (
        <div className="jse-row-gap">
          <AddFieldButton path={path} variant="secondary" />
          <JseButton
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleAdditionalPropertiesToggle}
          >
            {isAdditionalPropertiesForbidden
              ? t.additionalPropertiesForbid
              : t.additionalPropertiesAllow}
          </JseButton>
        </div>
      ) : null}
    </div>
  );
};

export default ObjectEditor;
