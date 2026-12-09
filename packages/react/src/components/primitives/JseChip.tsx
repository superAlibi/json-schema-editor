import type { FC } from "react";
import { mergeThemeClass, useThemeClasses } from "../../hooks/useThemeClasses.ts";

export type JseChipProps = {
  label: string;
  removable?: boolean;
  className?: string;
  onRemove?: () => void;
};

export const JseChip: FC<JseChipProps> = ({
  label,
  removable = false,
  className,
  onRemove,
}) => {
  const theme = useThemeClasses();
  const classes = mergeThemeClass("jse-chip", theme.chip, className);

  return (
    <span className={classes}>
      <span>{label}</span>
      {removable ? (
        <button type="button" className="jse-chip-remove" aria-label="Remove" onClick={onRemove}>
          &times;
        </button>
      ) : null}
    </span>
  );
};

export default JseChip;
