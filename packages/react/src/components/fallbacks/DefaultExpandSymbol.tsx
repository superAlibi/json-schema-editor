import type { ExpandSymbolContext } from "@jse/ui-schema";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { FC } from "react";
import { useTranslation } from "../../hooks/useTranslation.ts";

export const DefaultExpandSymbol: FC<ExpandSymbolContext> = ({
  canExpand,
  expanded,
  onToggle,
}) => {
  const t = useTranslation();

  if (canExpand) {
    return (
      <button
        type="button"
        className="jse-btn jse-btn-ghost jse-btn-icon"
        aria-label={expanded ? t.collapse : t.expand}
        aria-expanded={expanded}
        data-jse-expand-toggle=""
        data-jse-role="default-expand-symbol"
        onClick={() => onToggle()}
      >
        {expanded ? (
          <ChevronDown size={15} aria-hidden="true" />
        ) : (
          <ChevronRight size={15} aria-hidden="true" />
        )}
      </button>
    );
  }

  return (
    <span
      className="jse-btn jse-btn-ghost jse-btn-icon"
      aria-hidden="true"
      data-jse-expand-spacer=""
      data-jse-role="default-expand-symbol"
      style={{ visibility: "hidden", pointerEvents: "none" }}
    >
      <ChevronRight size={15} />
    </span>
  );
};

export default DefaultExpandSymbol;
