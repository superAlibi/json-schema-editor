import { en, type Translation } from "@jse-editor/core";
import { createContext, createElement, type ReactNode, useContext } from "react";

export const TranslationContext = createContext<Translation>(en);

export function TranslationProvider({
  translation,
  children,
}: {
  translation: Translation;
  children: ReactNode;
}) {
  return createElement(TranslationContext.Provider, { value: translation }, children);
}

export function useTranslation(): Translation {
  return useContext(TranslationContext);
}
