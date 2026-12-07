<script setup lang="ts">
import type { OneOfInputContext } from "@jse/ui-schema";
import { computed, defineComponent } from "vue";
import {
  resolveOneOfWidget,
  resolvePathUiSchema,
  useEditorComponents,
} from "../../composables/useEditorComponents.ts";
import DefaultOneOfInput from "./DefaultOneOfInput.vue";

const props = defineProps<OneOfInputContext>();
const registry = useEditorComponents();

const uiNode = computed(() => resolvePathUiSchema(registry.value, props.path));
const resolvedWidget = computed(() => resolveOneOfWidget(registry.value, props.path));
const effectiveReadOnly = computed(() => Boolean(props.readOnly || uiNode.value["ui:readonly"]));
const effectiveUiOptions = computed(() =>
  uiNode.value["ui:options"] || props.uiOptions
    ? { ...(uiNode.value["ui:options"] ?? {}), ...(props.uiOptions ?? {}) }
    : undefined,
);

const SlotRenderer = defineComponent({
  name: "OneOfInputSlotRenderer",
  setup() {
    return () => {
      const slot = registry.value.oneOfInputSlot;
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
  <SlotRenderer v-if="registry.oneOfInputSlot" />
  <component
    :is="resolvedWidget"
    v-else-if="resolvedWidget"
    :options="options"
    :value-type="valueType"
    :path="path"
    :schema="schema"
    :read-only="effectiveReadOnly"
    :ui-options="effectiveUiOptions"
    :on-update="onUpdate"
  />
  <DefaultOneOfInput
    v-else
    :options="options"
    :value-type="valueType"
    :path="path"
    :schema="schema"
    :read-only="effectiveReadOnly"
    :ui-options="effectiveUiOptions"
    :on-update="onUpdate"
  />
</template>
