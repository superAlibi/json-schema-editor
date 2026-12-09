import type { FC, FocusEvent, InputHTMLAttributes, KeyboardEvent } from "react";
import { mergeThemeClass, useThemeClasses } from "../../hooks/useThemeClasses.ts";

export type JseNumberInputProps = {
  id?: string;
  modelValue?: number | null;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number | string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  onUpdateModelValue?: (value: number | null) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
} & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "onBlur" | "onKeyDown" | "className" | "type" | "min" | "max" | "step"
>;

export const JseNumberInput: FC<JseNumberInputProps> = ({
  id,
  modelValue = null,
  placeholder,
  min,
  max,
  step = "any",
  disabled = false,
  invalid = false,
  className,
  onUpdateModelValue,
  onBlur,
  onKeyDown,
  ...rest
}) => {
  const theme = useThemeClasses();
  const classes = mergeThemeClass(
    invalid ? "jse-input jse-input-invalid" : "jse-input",
    theme.input,
    className,
  );
  const displayValue = modelValue === null ? "" : String(modelValue);

  const handleInput = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed === "") {
      onUpdateModelValue?.(null);
      return;
    }
    const num = Number(trimmed);
    if (!Number.isNaN(num)) {
      onUpdateModelValue?.(num);
    }
  };

  return (
    <input
      id={id}
      type="number"
      value={displayValue}
      placeholder={placeholder}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      aria-invalid={invalid || undefined}
      className={classes}
      onChange={(event) => handleInput(event.target.value)}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      {...rest}
    />
  );
};

export default JseNumberInput;
