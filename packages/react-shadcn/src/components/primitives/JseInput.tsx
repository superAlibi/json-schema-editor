import {
  type FC,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  useEffect,
  useRef,
} from "react";
import { mergeThemeClass, useThemeClasses } from "@jse-editor/react";

export type JseInputProps = {
  id?: string;
  modelValue?: string;
  type?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  autofocus?: boolean;
  className?: string;
  onUpdateModelValue?: (value: string) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
} & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "onBlur" | "onFocus" | "onKeyDown" | "className" | "type"
>;

export const JseInput: FC<JseInputProps> = ({
  id,
  modelValue = "",
  type = "text",
  placeholder,
  disabled = false,
  required = false,
  invalid = false,
  autofocus = false,
  className,
  onUpdateModelValue,
  onBlur,
  onFocus,
  onKeyDown,
  ...rest
}) => {
  const inputEl = useRef<HTMLInputElement>(null);
  const theme = useThemeClasses();
  const classes = mergeThemeClass(
    invalid ? "jse-input jse-input-invalid jse-shadcn-input" : "jse-input jse-shadcn-input",
    theme.input,
    className,
  );

  useEffect(() => {
    if (autofocus && inputEl.current) {
      inputEl.current.focus();
      inputEl.current.select();
    }
  }, [autofocus]);

  return (
    <input
      ref={inputEl}
      id={id}
      type={type}
      value={modelValue}
      placeholder={placeholder}
      disabled={disabled}
      required={required}
      aria-invalid={invalid || undefined}
      className={classes}
      onChange={(event) => onUpdateModelValue?.(event.target.value)}
      onBlur={onBlur}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
      {...rest}
    />
  );
};

export default JseInput;
