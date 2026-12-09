import type { DeleteButtonContext } from "@jse/ui-schema";
import { Trash2 } from "lucide-react";
import type { FC } from "react";
import { useTranslation } from "../../hooks/useTranslation.ts";
import { JseButton } from "../primitives/JseButton.tsx";

export const DefaultDeleteButton: FC<DeleteButtonContext> = ({ readOnly, onDelete }) => {
  const t = useTranslation();
  if (readOnly) return null;

  return (
    <JseButton
      type="button"
      variant="danger"
      size="icon"
      aria-label={t.propertyDelete}
      data-jse-delete-property=""
      data-jse-role="default-delete-button"
      onClick={() => onDelete()}
    >
      <Trash2 size={14} aria-hidden="true" />
    </JseButton>
  );
};

export default DefaultDeleteButton;
