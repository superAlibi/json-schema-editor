<script setup lang="ts">
import type { EnumInputContext } from "@jse/ui-schema";
import { computed, defineComponent } from "vue";
import {
  resolveEnumWidget,
  resolvePathUiSchema,
  useEditorComponents,
} from "../../composables/useEditorComponents.ts";
import DefaultEnumInput from "./DefaultEnumInput.vue";

const props = defineProps<EnumInputContext>();
const registry = useEditorComponents();

const uiNode = computed(() => resolvePathUiSchema(registry.value, props.path));
const resolvedWidget = computed(() => resolveEnumWidget(registry.value, props.path));
const effectiveReadOnly = computed(() => Boolean(props.readOnly || uiNode.value["ui:readonly"]));
const effectiveUiOptions = computed(() =>
  uiNode.value["ui:options"] || props.uiOptions
    ? { ...(uiNode.value["ui:options"] ?? {}), ...(props.uiOptions ?? {}) }
    : undefined,
);

const SlotRenderer = defineComponent({
  name: "EnumInputSlotRenderer",
  setup() {
    return () => {
      const slot = registry.value.enumInputSlot;
      if (slot) {
        return slot({
          ...props,
          readOnly: effectiveReadOnly.value,
          uiOptions: effectiveUiOptions.value,
        });
      }
      return null;
    };
  },
});
</script>

<template>
  <SlotRenderer v-if="registry.enumInputSlot" />
  <component
    v-else-if="resolvedWidget"
    :is="resolvedWidget"
    :values="values"
    :value-type="valueType"
    :path="path"
    :schema="schema"
    :read-only="effectiveReadOnly"
    :ui-options="effectiveUiOptions"
    :on-update="onUpdate"
  />
  <DefaultEnumInput
    v-else
    :values="values"
    :value-type="valueType"
    :path="path"
    :schema="schema"
    :read-only="effectiveReadOnly"
    :ui-options="effectiveUiOptions"
    :on-update="onUpdate"
  />
</template>
