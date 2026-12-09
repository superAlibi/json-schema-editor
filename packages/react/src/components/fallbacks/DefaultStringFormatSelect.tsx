import type { StringFormatContext } from "@jse/ui-schema";
import { type FC, useId } from "react";
import { useTranslation } from "../../hooks/useTranslation.ts";
import { JseSelect } from "../primitives/JseSelect.tsx";

export const DefaultStringFormatSelect: FC<StringFormatContext> = (props) => {
  const t = useTranslation();
  const formatId = useId();

  return (
    <div className="jse-field" data-jse-string-format="" data-jse-role="default-string-format">
      <label htmlFor={formatId} className="jse-label">
        {t.stringFormatLabel}
      </label>
      <JseSelect
        id={formatId}
        modelValue={props.modelValue}
        options={props.options}
        disabled={props.readOnly}
        data-jse-string-format-select=""
        onUpdateModelValue={(v) => props.onUpdate(v)}
      />
    </div>
  );
};

export default DefaultStringFormatSelect;
