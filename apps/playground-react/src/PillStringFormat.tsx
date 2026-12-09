import type { StringFormatContext } from "@jse/react";
import type { CSSProperties, FC } from "react";

const baseBtn: CSSProperties = {
  border: "1px solid #d1d5db",
  background: "#ffffff",
  color: "#111827",
  borderRadius: 999,
  padding: "0.25rem 0.7rem",
  fontSize: "0.8rem",
  lineHeight: 1.25,
  cursor: "pointer",
};

const activeBtn: CSSProperties = {
  ...baseBtn,
  borderColor: "#2563eb",
  background: "#eff6ff",
  color: "#1d4ed8",
};

/** Minimal custom `stringFormat` control for the React playground / docs island. */
export const PillStringFormat: FC<StringFormatContext> = ({
  modelValue,
  options,
  readOnly,
  onUpdate,
}) => {
  const current = modelValue || "none";

  return (
    <div
      className="pill-format"
      data-jse-role="pill-string-format"
      style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}
    >
      {options.map((opt) => {
        const active = opt.value === current;
        return (
          <button
            key={opt.value}
            type="button"
            data-active={String(active)}
            disabled={readOnly}
            onClick={() => onUpdate(opt.value)}
            style={active ? activeBtn : baseBtn}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};
