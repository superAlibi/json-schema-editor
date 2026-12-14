import { en, type Translation } from "@jse-editor/core";
import {
  type ComputedRef,
  computed,
  type InjectionKey,
  inject,
  type MaybeRefOrGetter,
  provide,
  toValue,
} from "vue";

export const TranslationKey: InjectionKey<ComputedRef<Translation>> = Symbol("JseTranslation");

const defaultTranslation = computed<Translation>(() => en);

export function provideTranslation(
  translation: MaybeRefOrGetter<Translation>,
): ComputedRef<Translation> {
  const resolved = computed<Translation>(() => toValue(translation));
  provide(TranslationKey, resolved);
  return resolved;
}

export function useTranslation(): ComputedRef<Translation> {
  return inject(TranslationKey, defaultTranslation);
}
