import type { FC, ReactNode } from "react";
import { mergeThemeClass, useThemeClasses } from "../../hooks/useThemeClasses.ts";

export type JseBadgeProps = {
  variant?: "default" | "primary" | "danger";
  className?: string;
  children?: ReactNode;
};

export const JseBadge: FC<JseBadgeProps> = ({
  variant = "default",
  className,
  children,
}) => {
  const theme = useThemeClasses();
  const variantClass =
    variant === "danger"
      ? "jse-badge-danger"
      : variant === "primary"
        ? "jse-badge-primary"
        : "";
  const classes = mergeThemeClass(
    `jse-badge ${variantClass}`.trim(),
    theme.badge,
    className,
  );

  return <span className={classes}>{children}</span>;
};

export default JseBadge;
