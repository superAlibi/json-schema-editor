import { cn } from "@jse-editor/core";
import type { EditorThemeClasses } from "@jse-editor/ui-schema";
import { createContext, createElement, type ReactNode, useContext, useMemo } from "react";

export const ThemeClassesContext = createContext<EditorThemeClasses>({});

export function ThemeClassesProvider({
  theme,
  children,
}: {
  theme?: EditorThemeClasses;
  children: ReactNode;
}) {
  const parent = useContext(ThemeClassesContext);
  const resolved = useMemo<EditorThemeClasses>(
    () => ({
      ...parent,
      ...(theme ?? {}),
    }),
    [parent, theme],
  );
  return createElement(ThemeClassesContext.Provider, { value: resolved }, children);
}

export function useThemeClasses(): EditorThemeClasses {
  return useContext(ThemeClassesContext);
}

export function mergeThemeClass(
  baseClass: string,
  slotOverride?: string,
  extraClass?: string,
): string {
  return cn(baseClass, slotOverride, extraClass);
}
