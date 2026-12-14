import { cn } from "@jse-editor/core";
import type { EditorThemeClasses } from "@jse-editor/ui-schema";
import {
  type ComputedRef,
  computed,
  type InjectionKey,
  inject,
  type MaybeRefOrGetter,
  provide,
  toValue,
} from "vue";

export const ThemeClassesKey: InjectionKey<ComputedRef<EditorThemeClasses>> =
  Symbol("JseThemeClasses");

const defaultTheme = computed<EditorThemeClasses>(() => ({}));

export function provideThemeClasses(
  theme: MaybeRefOrGetter<EditorThemeClasses | undefined>,
): ComputedRef<EditorThemeClasses> {
  const parent = inject(ThemeClassesKey, undefined);
  const resolved = computed<EditorThemeClasses>(() => ({
    ...(parent?.value ?? {}),
    ...(toValue(theme) ?? {}),
  }));
  provide(ThemeClassesKey, resolved);
  return resolved;
}

export function useThemeClasses(): ComputedRef<EditorThemeClasses> {
  return inject(ThemeClassesKey, defaultTheme);
}

export function mergeThemeClass(
  baseClass: string,
  slotOverride?: string,
  extraClass?: string,
): string {
  return cn(baseClass, slotOverride, extraClass);
}
