import {
  asObjectSchema,
  getSchemaDescription,
  getSchemaTitle,
  type JSONSchema,
  type ObjectJSONSchema,
} from "@jse-editor/core";
import type { KeyInputMetaPatch } from "@jse-editor/ui-schema";
import { type FC, useCallback, useEffect, useId, useRef, useState } from "react";
import { shouldHidePropertyMeta, useEditorRenderers } from "../../hooks/useEditorRenderers.ts";
import { useSchemaStore } from "../../hooks/useSchemaStore.ts";
import { useTranslation } from "../../hooks/useTranslation.ts";
import { TitleInputField } from "../fallbacks/TitleInputField.tsx";

export type RootSchemaMetaProps = {
  schema: JSONSchema;
  readOnly?: boolean;
};

const ROOT_PATH: string[] = [];

export const RootSchemaMeta: FC<RootSchemaMetaProps> = ({ schema, readOnly = false }) => {
  const store = useSchemaStore();
  const t = useTranslation();
  const registry = useEditorRenderers();
  const descriptionId = useId();

  const effectiveReadOnly = Boolean(readOnly);
  const hideMeta = shouldHidePropertyMeta(registry, ROOT_PATH, schema);

  const title = getSchemaTitle(schema);
  const description = getSchemaDescription(schema);

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState(title);
  const tempTitleRef = useRef(title);
  const [tempDescription, setTempDescription] = useState(description);

  useEffect(() => {
    setTempTitle(title);
    tempTitleRef.current = title;
  }, [title]);

  useEffect(() => {
    setTempDescription(description);
  }, [description]);

  const patchRootMeta = useCallback(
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

      store.replaceSchema(next);
    },
    [schema, store],
  );

  const startEditingTitle = () => {
    if (effectiveReadOnly || hideMeta) return;
    const nextTitle = getSchemaTitle(schema);
    tempTitleRef.current = nextTitle;
    setTempTitle(nextTitle);
    setIsEditingTitle(true);
  };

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
    patchRootMeta({ title: tempTitleRef.current });
    setIsEditingTitle(false);
  };

  const handleDescriptionUpdate = (val: string) => {
    setTempDescription(val);
  };

  const commitDescription = () => {
    if (tempDescription === getSchemaDescription(schema)) return;
    patchRootMeta({ description: tempDescription });
  };

  const show = !hideMeta && (!effectiveReadOnly || Boolean(title || description));
  if (!show) return null;

  return (
    <div className="jse-stack jse-root-meta" data-jse-root-meta="">
      <div className="jse-field">
        <label className="jse-label">{t.fieldTitle}</label>
        {!effectiveReadOnly && isEditingTitle ? (
          <div className="jse-property-title-edit">
            <TitleInputField
              modelValue={tempTitle}
              path={ROOT_PATH}
              schema={schema}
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
            data-jse-root-title=""
            onClick={startEditingTitle}
          >
            {title}
          </button>
        ) : !effectiveReadOnly ? (
          <button
            type="button"
            className="jse-property-title jse-property-title-empty"
            data-jse-root-title=""
            onClick={startEditingTitle}
          >
            {t.propertyTitleButton}
          </button>
        ) : (
          <p className="jse-muted" style={{ margin: 0 }}>
            {title}
          </p>
        )}
      </div>

      {!effectiveReadOnly || description ? (
        <div className="jse-field" data-jse-root-description="">
          <label className="jse-label" htmlFor={descriptionId}>
            {t.fieldDescription}
          </label>
          {!effectiveReadOnly ? (
            <input
              className="jse-input"
              type="text"
              id={descriptionId}
              value={tempDescription}
              placeholder={t.propertyDescriptionPlaceholder}
              data-jse-root-description-input=""
              onChange={(e) => handleDescriptionUpdate(e.target.value)}
              onBlur={commitDescription}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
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
    </div>
  );
};

export default RootSchemaMeta;
