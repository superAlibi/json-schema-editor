import type { FC } from "react";

export type JseSwitchProps = {
  id?: string;
  modelValue: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  onUpdateModelValue?: (value: boolean) => void;
};

export const JseSwitch: FC<JseSwitchProps> = ({
  id,
  modelValue,
  disabled = false,
  ariaLabel,
  onUpdateModelValue,
}) => {
  const toggle = () => {
    if (disabled) return;
    onUpdateModelValue?.(!modelValue);
  };

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={modelValue}
      aria-label={ariaLabel}
      disabled={disabled}
      className="jse-switch"
      onClick={toggle}
    >
      <span className="jse-switch-thumb" />
    </button>
  );
};

export default JseSwitch;
