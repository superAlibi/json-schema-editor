import { type EditorFieldType, type NewField, validateFieldName } from "@jse-editor/core";
import type { KeyInputMetaPatch } from "@jse-editor/ui-schema";
import type { AddFieldButtonHandle } from "@jse-editor/react";
import { HelpCircle, Plus } from "lucide-react";
import {
  type FormEvent,
  forwardRef,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { shouldHidePropertyMeta, useEditorRenderers } from "@jse-editor/react";
import { useSchemaStore } from "@jse-editor/react";
import { mergeThemeClass, useThemeClasses } from "@jse-editor/react";
import { useTranslation } from "@jse-editor/react";
import {
  KeyInputField,
  SchemaTypeSelector,
  TitleInputField,
} from "@jse-editor/react";
import { JseButton } from "../primitives/JseButton.tsx";
import { JseDialog } from "../primitives/JseDialog.tsx";
import { JseInput } from "../primitives/JseInput.tsx";
import { JseSwitch } from "../primitives/JseSwitch.tsx";

export type AddFieldButtonProps = {
  path: string[];
  variant?: "primary" | "secondary";
};

export const AddFieldButton = forwardRef<AddFieldButtonHandle, AddFieldButtonProps>(
  function AddFieldButton({ path, variant = "primary" }, ref) {
  const store = useSchemaStore();
  const t = useTranslation();
  const theme = useThemeClasses();
  const registry = useEditorRenderers();

  const [dialogVisible, setDialogVisible] = useState(false);
  const [fieldName, setFieldName] = useState("");
  const fieldNameRef = useRef("");
  const [fieldType, setFieldType] = useState<EditorFieldType>("string");
  const [fieldTitle, setFieldTitle] = useState("");
  const [fieldDescription, setFieldDescription] = useState("");
  const [fieldRequired, setFieldRequired] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const fieldNameId = useId();
  const fieldTitleId = useId();
  const fieldDescriptionId = useId();
  const fieldRequiredId = useId();

  const existingKeys = store.getExistingKeys(path);
  const hidePropertyMeta = shouldHidePropertyMeta(registry, path);

  const openDialog = () => {
    fieldNameRef.current = "";
    setFieldName("");
    setFieldType("string");
    setFieldTitle("");
    setFieldDescription("");
    setFieldRequired(false);
    setErrorMessage("");
    setDialogVisible(true);
  };

  useImperativeHandle(ref, () => ({ open: openDialog }), []);

  const closeDialog = () => {
    setDialogVisible(false);
    setErrorMessage("");
  };

  const handleKeyUpdate = (val: string) => {
    fieldNameRef.current = val;
    setFieldName(val);
    if (errorMessage) setErrorMessage("");
  };

  const handleMetaUpdate = (meta: KeyInputMetaPatch) => {
    if (meta.title !== undefined) setFieldTitle(meta.title);
    if (meta.description !== undefined) setFieldDescription(meta.description);
  };

  const handleSubmit = (event?: FormEvent) => {
    event?.preventDefault();
    const trimmed = fieldNameRef.current.trim();
    if (!validateFieldName(trimmed)) {
      setErrorMessage(t.fieldNameLabel);
      return;
    }
    if (existingKeys.includes(trimmed)) {
      setErrorMessage(t.fieldNameDuplicateError);
      return;
    }

    const newField: NewField = {
      name: trimmed,
      type: fieldType,
      title: fieldTitle.trim() || undefined,
      description: fieldDescription.trim() || undefined,
      required: fieldRequired,
    };

    const added = store.addProperty(path, newField);
    if (!added) {
      setErrorMessage(t.fieldNameDuplicateError);
      return;
    }
    closeDialog();
  };

  return (
    <>
      <JseButton
        type="button"
        variant={variant === "primary" ? "primary" : "secondary"}
        size="sm"
        className={mergeThemeClass(
          "",
          variant === "primary" ? theme.buttonPrimary : theme.button,
        )}
        data-jse-add-field-trigger=""
        onClick={openDialog}
      >
        <Plus size={14} aria-hidden="true" />
        <span>{t.fieldAddNewButton}</span>
      </JseButton>

      <JseDialog
        visible={dialogVisible}
        title={t.fieldAddNewLabel}
        description={t.fieldAddNewDescription}
        onUpdateVisible={(v) => setDialogVisible(v)}
      >
        <form className="jse-stack" onSubmit={handleSubmit}>
          <div className={hidePropertyMeta ? "jse-field" : "jse-grid-2"}>
            <div className="jse-field">
              <label htmlFor={fieldNameId} className="jse-label">
                {t.fieldNameLabel}{" "}
                <span
                  title={t.fieldNameTooltip}
                  style={{ display: "inline-flex", verticalAlign: "middle" }}
                >
                  <HelpCircle size={12} aria-hidden="true" />
                </span>
              </label>
              <KeyInputField
                modelValue={fieldName}
                path={path}
                mode="create"
                existingKeys={existingKeys}
                placeholder={t.fieldNamePlaceholder}
                title={fieldTitle}
                description={fieldDescription}
                onUpdate={handleKeyUpdate}
                onUpdateMeta={handleMetaUpdate}
                onCommit={() => handleSubmit()}
                onCancel={closeDialog}
              />
              {errorMessage ? <span className="jse-error">{errorMessage}</span> : null}
            </div>

            {!hidePropertyMeta ? (
              <div className="jse-field">
                <label htmlFor={fieldTitleId} className="jse-label">
                  {t.fieldTitle}{" "}
                  <span
                    title={t.fieldTitleTooltip}
                    style={{ display: "inline-flex", verticalAlign: "middle" }}
                  >
                    <HelpCircle size={12} aria-hidden="true" />
                  </span>
                </label>
                <TitleInputField
                  modelValue={fieldTitle}
                  path={path}
                  mode="create"
                  placeholder={t.fieldTitlePlaceholder}
                  onUpdate={setFieldTitle}
                  onCommit={() => handleSubmit()}
                  onCancel={closeDialog}
                />
              </div>
            ) : null}
          </div>

          {!hidePropertyMeta ? (
            <div className="jse-field">
              <label htmlFor={fieldDescriptionId} className="jse-label">
                {t.fieldDescription}{" "}
                <span
                  title={t.fieldDescriptionTooltip}
                  style={{ display: "inline-flex", verticalAlign: "middle" }}
                >
                  <HelpCircle size={12} aria-hidden="true" />
                </span>
              </label>
              <JseInput
                id={fieldDescriptionId}
                modelValue={fieldDescription}
                placeholder={t.fieldDescriptionPlaceholder}
                data-jse-add-field-description=""
                onUpdateModelValue={setFieldDescription}
              />
            </div>
          ) : null}

          <div className="jse-field">
            <span className="jse-label">{t.fieldType}</span>
            <SchemaTypeSelector
              modelValue={fieldType}
              onUpdateModelValue={setFieldType}
            />
          </div>

          <div
            className="jse-row-gap"
            style={{ justifyContent: "space-between", paddingTop: "0.25rem" }}
          >
            <div className="jse-row-gap">
              <JseSwitch
                id={fieldRequiredId}
                modelValue={fieldRequired}
                onUpdateModelValue={setFieldRequired}
              />
              <label htmlFor={fieldRequiredId} className="jse-label" style={{ cursor: "pointer" }}>
                {t.fieldRequiredLabel}
              </label>
            </div>
          </div>

          <div className="jse-dialog-footer">
            <JseButton type="button" variant="secondary" onClick={closeDialog}>
              {t.fieldAddNewCancel}
            </JseButton>
            <JseButton type="submit" variant="primary" data-jse-add-field-confirm="">
              {t.fieldAddNewConfirm}
            </JseButton>
          </div>
        </form>
      </JseDialog>
    </>
  );
  },
);

export default AddFieldButton;
