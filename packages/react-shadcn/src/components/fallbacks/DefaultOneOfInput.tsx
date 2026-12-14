import { normalizeOneOfOptions, type OneOfOption, optionLabel } from "@jse-editor/core";
import type { OneOfInputContext } from "@jse-editor/ui-schema";
import { type FC, type KeyboardEvent, useState } from "react";
import { useTranslation } from "@jse-editor/react";
import { JseButton } from "../primitives/JseButton.tsx";
import { JseChip } from "../primitives/JseChip.tsx";
import { JseInput } from "../primitives/JseInput.tsx";

export const DefaultOneOfInput: FC<OneOfInputContext> = (props) => {
  const t = useTranslation();
  const [draftValue, setDraftValue] = useState("");
  const [draftTitle, setDraftTitle] = useState("");

  const parseDraft = (raw: string): unknown => {
    const trimmed = raw.trim();
    if (!trimmed) return undefined;
    if (props.valueType === "number") {
      const num = Number(trimmed);
      return Number.isNaN(num) ? undefined : num;
    }
    if (props.valueType === "integer") {
      const num = Number(trimmed);
      return Number.isNaN(num) ? undefined : Math.trunc(num);
    }
    if (props.valueType === "boolean") {
      if (trimmed === "true") return true;
      if (trimmed === "false") return false;
      return undefined;
    }
    if (props.valueType === "mixed") {
      try {
        return JSON.parse(trimmed);
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  };

  const handleAdd = () => {
    if (props.readOnly) return;
    const parsed = parseDraft(draftValue);
    if (parsed === undefined) return;
    const option: OneOfOption = {
      const: parsed,
      title: draftTitle.trim() || String(parsed),
    };
    const next = normalizeOneOfOptions([...props.options, option], props.valueType);
    props.onUpdate(next);
    setDraftValue("");
    setDraftTitle("");
  };

  const handleRemove = (index: number) => {
    if (props.readOnly) return;
    const next = [...props.options];
    next.splice(index, 1);
    props.onUpdate(next);
  };

  const handleKeydown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleAdd();
    }
  };

  return (
    <div className="jse-stack" data-jse-role="default-oneof-input">
      <div className="jse-row-gap">
        {props.options.length > 0 ? (
          props.options.map((opt, idx) => {
            const label = optionLabel(opt);
            const chipLabel =
              label === String(opt.const) ? label : `${label} (${String(opt.const)})`;
            return (
              <JseChip
                key={`oneof-${idx}-${String(opt.const)}`}
                label={chipLabel}
                removable={!props.readOnly}
                onRemove={() => handleRemove(idx)}
              />
            );
          })
        ) : (
          <span className="jse-muted" style={{ fontStyle: "italic" }}>
            {t.oneOfAllowedValuesNone}
          </span>
        )}
      </div>

      {!props.readOnly ? (
        <div className="jse-stack">
          <div className="jse-row-gap" style={{ flexWrap: "nowrap" }}>
            <JseInput
              modelValue={draftValue}
              type={
                props.valueType === "number" || props.valueType === "integer" ? "number" : "text"
              }
              placeholder={t.oneOfOptionValuePlaceholder}
              data-jse-role="default-oneof-value"
              onUpdateModelValue={setDraftValue}
              onKeyDown={handleKeydown}
            />
            <JseInput
              modelValue={draftTitle}
              type="text"
              placeholder={t.oneOfOptionTitlePlaceholder}
              data-jse-role="default-oneof-title"
              onUpdateModelValue={setDraftTitle}
              onKeyDown={handleKeydown}
            />
            <JseButton
              type="button"
              variant="secondary"
              size="sm"
              data-jse-role="default-oneof-add"
              onClick={handleAdd}
            >
              {t.oneOfAllowedValuesAddLabel}
            </JseButton>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default DefaultOneOfInput;
