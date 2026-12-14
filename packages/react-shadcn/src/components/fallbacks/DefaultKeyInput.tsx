import type { KeyInputContext } from "@jse-editor/ui-schema";
import type { FC, KeyboardEvent } from "react";
import { JseInput } from "../primitives/JseInput.tsx";

export const DefaultKeyInput: FC<KeyInputContext> = (props) => {
  const handleKeydown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      props.onCommit?.();
    } else if (event.key === "Escape") {
      props.onCancel?.();
    }
  };

  const handleBlur = () => {
    if (props.mode === "rename") {
      props.onCommit?.();
    }
  };

  return (
    <JseInput
      modelValue={props.modelValue}
      placeholder={props.placeholder}
      disabled={props.disabled}
      autofocus={props.mode === "rename"}
      data-jse-role="default-key-input"
      onUpdateModelValue={props.onUpdate}
      onKeyDown={handleKeydown}
      onBlur={handleBlur}
    />
  );
};

export default DefaultKeyInput;
