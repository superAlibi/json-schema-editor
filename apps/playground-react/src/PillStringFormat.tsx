import type { StringFormatContext } from "@jse/react";
import type { FC } from "react";

/** Minimal custom `stringFormat` control for the React playground. */
export const PillStringFormat: FC<StringFormatContext> = ({
  modelValue,
  options,
  readOnly,
  onUpdate,
}) => {
  const current = modelValue || "none";

  return (
    <div className="pill-format" data-jse-role="pill-string-format">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          data-active={String(opt.value === current)}
          disabled={readOnly}
          onClick={() => onUpdate(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
};
