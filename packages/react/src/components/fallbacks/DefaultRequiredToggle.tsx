import type { RequiredToggleContext } from "@jse/ui-schema";
import type { FC } from "react";
import { useTranslation } from "../../hooks/useTranslation.ts";

export const DefaultRequiredToggle: FC<RequiredToggleContext> = ({
  readOnly,
  required,
  onToggle,
}) => {
  const t = useTranslation();
  if (readOnly) return null;

  return (
    <button
      type="button"
      className={`jse-req-btn ${required ? "jse-req-btn-required" : "jse-req-btn-optional"}`}
      aria-pressed={required}
      title={required ? t.propertyRequired : t.propertyOptional}
      data-jse-required-toggle=""
      data-jse-role="default-required-toggle"
      onClick={() => onToggle()}
    >
      {required ? t.propertyRequired : t.propertyOptional}
    </button>
  );
};

export default DefaultRequiredToggle;
