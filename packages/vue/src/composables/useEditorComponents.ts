import type { EnumInputContext, KeyInputContext } from "@jse/core";
import {
  type Component,
  type ComputedRef,
  computed,
  type InjectionKey,
  inject,
  type MaybeRefOrGetter,
  markRaw,
  provide,
  type Slot,
  toValue,
} from "vue";

export interface EditorComponents {
  /** Custom component replacing property-key text input (falls back to DefaultKeyInput). */
  keyInput?: Component<KeyInputContext>;
  /** Custom component replacing manual enum value editor (falls back to DefaultEnumInput). */
  enumInput?: Component<EnumInputContext>;
}

export interface ResolvedEditorRegistry {
  keyInput?: Component<KeyInputContext>;
  enumInput?: Component<EnumInputContext>;
  keyInputSlot?: Slot<KeyInputContext>;
  enumInputSlot?: Slot<EnumInputContext>;
  enableEnumType: boolean;
}

export const EditorComponentsKey: InjectionKey<ComputedRef<ResolvedEditorRegistry>> =
  Symbol("JseEditorComponents");

function toRawComponent<T extends Component>(comp: T | undefined): T | undefined {
  if (!comp) return undefined;
  return typeof comp === "object" || typeof comp === "function" ? markRaw(comp) : comp;
}

/**
 * Provide custom extension components (and optional scoped slots) to the entire
 * recursive editor subtree. Components are automatically `markRaw`-wrapped so
 * Vue never proxies component definitions.
 */
export function provideEditorComponents(
  components: MaybeRefOrGetter<EditorComponents | undefined>,
  options?: {
    keyInputSlot?: () => Slot<KeyInputContext> | undefined;
    enumInputSlot?: () => Slot<EnumInputContext> | undefined;
    enableEnumType?: MaybeRefOrGetter<boolean>;
  },
): ComputedRef<ResolvedEditorRegistry> {
  const parent = inject(EditorComponentsKey, undefined);

  const resolved = computed<ResolvedEditorRegistry>(() => {
    const local = toValue(components) ?? {};
    const parentVal = parent?.value;
    const localKeySlot = options?.keyInputSlot?.();
    const localEnumSlot = options?.enumInputSlot?.();

    return {
      keyInput: toRawComponent(local.keyInput) ?? parentVal?.keyInput,
      enumInput: toRawComponent(local.enumInput) ?? parentVal?.enumInput,
      keyInputSlot: localKeySlot ?? parentVal?.keyInputSlot,
      enumInputSlot: localEnumSlot ?? parentVal?.enumInputSlot,
      enableEnumType:
        options?.enableEnumType !== undefined
          ? toValue(options.enableEnumType)
          : (parentVal?.enableEnumType ?? true),
    };
  });

  provide(EditorComponentsKey, resolved);
  return resolved;
}

const defaultRegistry = computed<ResolvedEditorRegistry>(() => ({
  enableEnumType: true,
}));

export function useEditorComponents(): ComputedRef<ResolvedEditorRegistry> {
  return inject(EditorComponentsKey, defaultRegistry);
}
