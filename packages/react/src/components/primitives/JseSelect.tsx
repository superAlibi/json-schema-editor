import type { FC, SelectHTMLAttributes } from "react";
import { mergeThemeClass, useThemeClasses } from "../../hooks/useThemeClasses.ts";

export interface SelectOption {
  label: string;
  value: string;
}

export type JseSelectProps = {
  id?: string;
  modelValue: string;
  options: SelectOption[];
  disabled?: boolean;
  compact?: boolean;
  ariaLabel?: string;
  className?: string;
  onUpdateModelValue?: (value: string) => void;
} & Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "value" | "onChange" | "className" | "disabled" | "id"
>;

export const JseSelect: FC<JseSelectProps> = ({
  id,
  modelValue,
  options,
  disabled = false,
  compact = false,
  ariaLabel,
  className,
  onUpdateModelValue,
  ...rest
}) => {
  const theme = useThemeClasses();
  const classes = mergeThemeClass(
    compact ? "jse-select jse-select-compact" : "jse-select",
    theme.select,
    className,
  );

  return (
    <select
      id={id}
      value={modelValue}
      disabled={disabled}
      aria-label={ariaLabel}
      className={classes}
      onChange={(event) => onUpdateModelValue?.(event.target.value)}
      {...rest}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
};

export default JseSelect;
