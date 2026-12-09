import { X } from "lucide-react";
import { type FC, type ReactNode, useEffect } from "react";
import { createPortal } from "react-dom";
import { mergeThemeClass, useThemeClasses } from "../../hooks/useThemeClasses.ts";

export type JseDialogProps = {
  visible: boolean;
  title?: string;
  description?: string;
  className?: string;
  header?: ReactNode;
  children?: ReactNode;
  onUpdateVisible?: (value: boolean) => void;
};

export const JseDialog: FC<JseDialogProps> = ({
  visible,
  title,
  description,
  className,
  header,
  children,
  onUpdateVisible,
}) => {
  const theme = useThemeClasses();
  const dialogClasses = mergeThemeClass("jse-dialog", theme.dialog, className);

  const close = () => {
    onUpdateVisible?.(false);
  };

  useEffect(() => {
    if (typeof document === "undefined" || !visible) return;
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeydown);
    return () => document.removeEventListener("keydown", onKeydown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!visible || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="jse-dialog-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className={dialogClasses}>
        <div className="jse-dialog-header">
          <div style={{ flex: "1 1 auto" }}>
            {header ?? (
              <>
                {title ? <h3 className="jse-header-title">{title}</h3> : null}
                {description ? (
                  <p className="jse-muted" style={{ margin: "0.25rem 0 0" }}>
                    {description}
                  </p>
                ) : null}
              </>
            )}
          </div>
          <button type="button" className="jse-icon-btn" aria-label="Close" onClick={close}>
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
};

export default JseDialog;
