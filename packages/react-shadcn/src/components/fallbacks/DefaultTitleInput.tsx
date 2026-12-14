import type { TitleInputContext } from "@jse-editor/ui-schema";
import type { FC, KeyboardEvent } from "react";
import { JseInput } from "../primitives/JseInput.tsx";

export const DefaultTitleInput: FC<TitleInputContext> = (props) => {
  const handleKeydown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      props.onCommit?.();
    } else if (event.key === "Escape") {
      props.onCancel?.();
    }
  };

  const handleBlur = () => {
    if (props.mode === "edit") {
      props.onCommit?.();
    }
  };

  return (
    <JseInput
      modelValue={props.modelValue}
      placeholder={props.placeholder}
      disabled={props.disabled}
      autofocus={props.mode === "edit"}
      className="jse-title-input"
      data-jse-role="default-title-input"
      onUpdateModelValue={props.onUpdate}
      onKeyDown={handleKeydown}
      onBlur={handleBlur}
    />
  );
};

export default DefaultTitleInput;
