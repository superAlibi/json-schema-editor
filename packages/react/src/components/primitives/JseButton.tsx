import type { ButtonHTMLAttributes, FC, ReactNode } from "react";
import { mergeThemeClass, useThemeClasses } from "../../hooks/useThemeClasses.ts";

export type JseButtonProps = {
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "icon";
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "disabled" | "className" | "children">;

export const JseButton: FC<JseButtonProps> = ({
  type = "button",
  variant = "primary",
  size = "md",
  disabled = false,
  className,
  children,
  ...rest
}) => {
  const theme = useThemeClasses();
  const variantClass =
    variant === "primary"
      ? "jse-btn-primary"
      : variant === "secondary"
        ? "jse-btn-secondary"
        : variant === "ghost"
          ? "jse-btn-ghost"
          : variant === "danger"
            ? "jse-btn-danger"
            : "";
  const sizeClass = size === "sm" ? "jse-btn-sm" : size === "icon" ? "jse-btn-icon" : "";
  const slotOverride = variant === "primary" ? theme.buttonPrimary : theme.button;
  const classes = mergeThemeClass(
    `jse-btn ${variantClass} ${sizeClass}`.trim(),
    slotOverride,
    className,
  );

  return (
    <button type={type} disabled={disabled} className={classes} {...rest}>
      {children}
    </button>
  );
};

export default JseButton;
