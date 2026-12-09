import {
  asObjectSchema,
  convertFieldType,
  deriveEditorFieldType,
  type EditorFieldType,
  getSchemaDescription,
  getSchemaTitle,
  type JSONSchema,
  listEditorFieldTypes,
  type ObjectJSONSchema,
  type ValidationTreeNode,
  validateFieldName,
} from "@jse/core";
import type { KeyInputMetaPatch, PropertyLabelContext } from "@jse/ui-schema";
import {
  createElement,
  type FC,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  canExpandPropertyBody,
  resolveLabelEntry,
  resolveTypePanelEntry,
  shouldHidePropertyMeta,
  useEditorRenderers,
} from "../../hooks/useEditorRenderers.ts";
import { usePropertyExpanded } from "../../hooks/usePropertyExpand.ts";
import { useSchemaStore } from "../../hooks/useSchemaStore.ts";
import { mergeThemeClass, useThemeClasses } from "../../hooks/useThemeClasses.ts";
import { useTranslation } from "../../hooks/useTranslation.ts";
import { DeleteButtonField } from "../fallbacks/DeleteButtonField.tsx";
import { ExpandSymbolField } from "../fallbacks/ExpandSymbolField.tsx";
import { KeyInputField } from "../fallbacks/KeyInputField.tsx";
import { RequiredToggleField } from "../fallbacks/RequiredToggleField.tsx";
import { TitleInputField } from "../fallbacks/TitleInputField.tsx";
import { TypeSelectField } from "../fallbacks/TypeSelectField.tsx";
import { JseBadge } from "../primitives/JseBadge.tsx";
import { JseInput } from "../primitives/JseInput.tsx";
import { TypeEditor } from "./TypeEditor.tsx";

export type SchemaPropertyEditorProps = {
  path: string[];
  name: string;
  schema: JSONSchema;
  required?: boolean;
  readOnly?: boolean;
  validationNode?: ValidationTreeNode;
  depth?: number;
};

export const SchemaPropertyEditor: FC<SchemaPropertyEditorProps> = ({
  path,
  name,
  schema,
  required = false,
  readOnly = false,
  validationNode,
  depth = 0,
}) => {
  const store = useSchemaStore();
  const t = useTranslation();
  const registry = useEditorRenderers();
  const theme = useThemeClasses();

  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempName, setTempName] = useState(name);
  const tempNameRef = useRef(name);
  const [tempTitle, setTempTitle] = useState(getSchemaTitle(schema));
  const tempTitleRef = useRef(getSchemaTitle(schema));
  const [tempDescription, setTempDescription] = useState(getSchemaDescription(schema));
  const [renameError, setRenameError] = useState("");
  const descriptionId = useId();

  useEffect(() => {
    tempNameRef.current = name;
    setTempName(name);
  }, [name]);

  useEffect(() => {
    const nextTitle = getSchemaTitle(schema);
    tempTitleRef.current = nextTitle;
    setTempTitle(nextTitle);
  }, [schema]);

  useEffect(() => {
    setTempDescription(getSchemaDescription(schema));
  }, [schema]);

  const currentPath = useMemo(() => [...path, name], [path, name]);
  const { expanded, setExpanded, toggle: toggleExpanded } = usePropertyExpanded(currentPath);

  const effectiveReadOnly = Boolean(readOnly);
  const hidePropertyMeta = shouldHidePropertyMeta(registry, currentPath);

  const siblingKeys = store.getExistingKeys(path).filter((key) => key !== name);

  const fieldType = deriveEditorFieldType(schema, registry.enableEnumType);

  const typePanelEntry = resolveTypePanelEntry(registry, {
    path: currentPath,
    schema,
    fieldType,
  });

  const labelEntry = resolveLabelEntry(registry, {
    path: currentPath,
    schema,
    fieldType,
  });

  const typeOptions = listEditorFieldTypes({
    enableEnumType: registry.enableEnumType,
    disabledFieldTypes: registry.disabledFieldTypes,
    includeNull: true,
  });

  const canExpand = canExpandPropertyBody(registry, {
    path: currentPath,
    schema,
    fieldType,
  });

  useEffect(() => {
    if (!canExpand) setExpanded(false);
  }, [canExpand, setExpanded]);

  const title = getSchemaTitle(schema);
  const description = getSchemaDescription(schema);
  const errorCount = validationNode?.cumulativeChildrenErrors ?? 0;

  const startEditingName = () => {
    if (effectiveReadOnly) return;
    tempNameRef.current = name;
    setTempName(name);
    setRenameError("");
    setIsEditingName(true);
  };

  const startEditingTitle = () => {
    if (effectiveReadOnly || hidePropertyMeta) return;
    const nextTitle = getSchemaTitle(schema);
    tempTitleRef.current = nextTitle;
    setTempTitle(nextTitle);
    setIsEditingTitle(true);
  };

  const handleRenameUpdate = (val: string) => {
    tempNameRef.current = val;
    setTempName(val);
    if (renameError) setRenameError("");
  };

  const cancelRename = () => {
    tempNameRef.current = name;
    setTempName(name);
    setRenameError("");
    setIsEditingName(false);
  };

  const commitRename = () => {
    const trimmed = tempNameRef.current.trim();
    if (!trimmed || trimmed === name) {
      cancelRename();
      return;
    }

    if (!validateFieldName(trimmed)) {
      setRenameError(t.fieldNameLabel);
      return;
    }
    if (siblingKeys.includes(trimmed)) {
      setRenameError(t.fieldNameDuplicateError);
      return;
    }

    const ok = store.renameProperty(path, name, trimmed);
    if (!ok) {
      setRenameError(t.fieldNameDuplicateError);
      return;
    }

    setRenameError("");
    setIsEditingName(false);
  };

  const patchPropertyMeta = useCallback(
    (meta: KeyInputMetaPatch) => {
      const base = asObjectSchema(schema);
      const next: ObjectJSONSchema = { ...base };

      if (meta.title !== undefined) {
        const trimmed = meta.title.trim();
        if (trimmed) next.title = trimmed;
        else delete next.title;
      }

      if (meta.description !== undefined) {
        const trimmed = meta.description.trim();
        if (trimmed) next.description = trimmed;
        else delete next.description;
      }

      store.updateProperty(path, name, next);
    },
    [schema, store, path, name],
  );

  const handleTitleUpdate = (val: string) => {
    tempTitleRef.current = val;
    setTempTitle(val);
  };

  const cancelTitleEdit = () => {
    const nextTitle = getSchemaTitle(schema);
    tempTitleRef.current = nextTitle;
    setTempTitle(nextTitle);
    setIsEditingTitle(false);
  };

  const handleTitleSubmit = () => {
    patchPropertyMeta({ title: tempTitleRef.current });
    setIsEditingTitle(false);
  };

  const handleDescriptionUpdate = (val: string) => {
    setTempDescription(val);
  };

  const commitDescription = () => {
    if (tempDescription === getSchemaDescription(schema)) return;
    patchPropertyMeta({ description: tempDescription });
  };

  const handleTypeChange = (newType: EditorFieldType) => {
    const updated = convertFieldType(schema, newType);
    store.updateProperty(path, name, updated);
  };

  const handleRequiredToggle = () => {
    if (effectiveReadOnly) return;
    store.setPropertyRequired(path, name, !required);
  };

  const handleDelete = () => {
    if (effectiveReadOnly) return;
    store.deleteProperty(path, name);
  };

  const handleLabelRename = (newKey: string): boolean => {
    const trimmed = newKey.trim();
    if (!trimmed || trimmed === name) return true;
    if (!validateFieldName(trimmed)) {
      setRenameError(t.fieldNameLabel);
      return false;
    }
    if (siblingKeys.includes(trimmed)) {
      setRenameError(t.fieldNameDuplicateError);
      return false;
    }
    const ok = store.renameProperty(path, name, trimmed);
    if (!ok) {
      setRenameError(t.fieldNameDuplicateError);
      return false;
    }
    setRenameError("");
    return true;
  };

  const labelContext: PropertyLabelContext = {
    name,
    title,
    description,
    path: currentPath,
    schema,
    fieldType,
    typeOptions,
    required: Boolean(required),
    existingKeys: siblingKeys,
    expanded,
    canExpand,
    readOnly: effectiveReadOnly,
    errorCount,
    uiOptions: labelEntry?.defaultOptions,
    onRename: handleLabelRename,
    onUpdateMeta: patchPropertyMeta,
    onTypeChange: handleTypeChange,
    onRequiredToggle: handleRequiredToggle,
    onDelete: handleDelete,
    onToggleExpand: toggleExpanded,
  };

  const handleSchemaChange = (updatedSchema: ObjectJSONSchema) => {
    const currentTitle = getSchemaTitle(schema);
    const currentDescription = getSchemaDescription(schema);
    const next: ObjectJSONSchema = { ...updatedSchema };
    if (currentTitle) {
      next.title = currentTitle;
    } else {
      delete next.title;
    }
    if (currentDescription) {
      next.description = currentDescription;
    } else {
      delete next.description;
    }
    store.updateProperty(path, name, next);
  };

  return (
    <div
      className={mergeThemeClass(
        "jse-property-card",
        expanded ? theme.rowExpanded : undefined,
        mergeThemeClass(theme.row ?? ""),
      )}
      style={{ marginLeft: depth > 0 ? "0.25rem" : "0" }}
      data-jse-property={name}
    >
      <div className={mergeThemeClass("jse-property-row", theme.row)}>
        {labelEntry ? (
          createElement(labelEntry.renderer, {
            ...labelContext,
            "data-jse-property-label": "",
            "data-jse-renderer": labelEntry.name,
          } as never)
        ) : (
          <>
            <ExpandSymbolField
              expanded={expanded}
              canExpand={canExpand}
              path={currentPath}
              readOnly={effectiveReadOnly}
              schema={schema}
              onToggle={toggleExpanded}
            />

            <div className="jse-property-main">
              <div className="jse-property-identity">
                {!effectiveReadOnly && isEditingName ? (
                  <div className="jse-property-key-edit">
                    <KeyInputField
                      modelValue={tempName}
                      path={currentPath}
                      mode="rename"
                      existingKeys={siblingKeys}
                      placeholder={t.fieldNamePlaceholder}
                      title={title}
                      description={description}
                      onUpdate={handleRenameUpdate}
                      onUpdateMeta={patchPropertyMeta}
                      onCommit={commitRename}
                      onCancel={cancelRename}
                    />
                    {renameError ? <div className="jse-error">{renameError}</div> : null}
                  </div>
                ) : (
                  <button
                    type="button"
                    className="jse-property-name"
                    disabled={effectiveReadOnly}
                    data-jse-property-name=""
                    onClick={startEditingName}
                  >
                    {name}
                  </button>
                )}

                {!hidePropertyMeta ? (
                  !effectiveReadOnly && isEditingTitle ? (
                    <div className="jse-property-title-edit">
                      <TitleInputField
                        modelValue={tempTitle}
                        path={currentPath}
                        mode="edit"
                        placeholder={t.propertyTitlePlaceholder}
                        onUpdate={handleTitleUpdate}
                        onCommit={handleTitleSubmit}
                        onCancel={cancelTitleEdit}
                      />
                    </div>
                  ) : title ? (
                    <button
                      type="button"
                      className="jse-property-title"
                      disabled={effectiveReadOnly}
                      data-jse-property-title=""
                      onClick={startEditingTitle}
                    >
                      {title}
                    </button>
                  ) : !effectiveReadOnly ? (
                    <button
                      type="button"
                      className="jse-property-title jse-property-title-empty"
                      data-jse-property-title=""
                      onClick={startEditingTitle}
                    >
                      {t.propertyTitleButton}
                    </button>
                  ) : null
                ) : null}
              </div>
            </div>

            <div className="jse-property-actions">
              {errorCount > 0 ? <JseBadge variant="danger">{errorCount}</JseBadge> : null}

              <TypeSelectField
                readOnly={effectiveReadOnly}
                path={currentPath}
                modelValue={fieldType}
                schema={schema}
                onUpdateModelValue={handleTypeChange}
              />

              <RequiredToggleField
                required={Boolean(required)}
                path={currentPath}
                readOnly={effectiveReadOnly}
                schema={schema}
                onToggle={handleRequiredToggle}
              />

              <DeleteButtonField
                path={currentPath}
                readOnly={effectiveReadOnly}
                schema={schema}
                onDelete={handleDelete}
              />
            </div>
          </>
        )}
      </div>

      {expanded && canExpand ? (
        <div className="jse-property-body">
          {!hidePropertyMeta && (!effectiveReadOnly || description) ? (
            <div className="jse-field" data-jse-property-description="">
              <label className="jse-label" htmlFor={descriptionId}>
                {t.fieldDescription}
              </label>
              {!effectiveReadOnly ? (
                <JseInput
                  id={descriptionId}
                  modelValue={tempDescription}
                  placeholder={t.propertyDescriptionPlaceholder}
                  data-jse-property-description-input=""
                  onUpdateModelValue={handleDescriptionUpdate}
                  onBlur={commitDescription}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      commitDescription();
                    }
                  }}
                />
              ) : (
                <p className="jse-muted" style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                  {description}
                </p>
              )}
            </div>
          ) : null}

          {typePanelEntry ? (
            <TypeEditor
              readOnly={effectiveReadOnly}
              schema={schema}
              path={currentPath}
              validationNode={validationNode}
              depth={depth + 1}
              onChange={handleSchemaChange}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default SchemaPropertyEditor;
