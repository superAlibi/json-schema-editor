<script setup lang="ts">
import type { KeyInputContext } from "@jse/ui-schema";
import { computed, defineComponent } from "vue";
import {
  resolveKeyWidget,
  resolvePathUiSchema,
  useEditorComponents,
} from "../../composables/useEditorComponents.ts";
import DefaultKeyInput from "./DefaultKeyInput.vue";

const props = defineProps<KeyInputContext>();
const registry = useEditorComponents();

const uiNode = computed(() => resolvePathUiSchema(registry.value, props.path));
const resolvedWidget = computed(() => resolveKeyWidget(registry.value, props.path));
const effectiveDisabled = computed(() => Boolean(props.disabled || uiNode.value["ui:readonly"]));
const effectivePlaceholder = computed(() => uiNode.value["ui:placeholder"] ?? props.placeholder);
const effectiveUiOptions = computed(() =>
  uiNode.value["ui:options"] || props.uiOptions
    ? { ...(uiNode.value["ui:options"] ?? {}), ...(props.uiOptions ?? {}) }
    : undefined,
);

const SlotRenderer = defineComponent({
  name: "KeyInputSlotRenderer",
  setup() {
    return () => {
      const slot = registry.value.keyInputSlot;
      if (slot) {
        return slot({
          ...props,
          disabled: effectiveDisabled.value,
          placeholder: effectivePlaceholder.value,
          uiOptions: effectiveUiOptions.value,
        });
      }
      return null;
    };
  },
});
</script>

<template>
  <SlotRenderer v-if="registry.keyInputSlot" />
  <component
    v-else-if="resolvedWidget"
    :is="resolvedWidget"
    :model-value="modelValue"
    :path="path"
    :mode="mode"
    :existing-keys="existingKeys"
    :disabled="effectiveDisabled"
    :placeholder="effectivePlaceholder"
    :ui-options="effectiveUiOptions"
    :on-update="onUpdate"
    :on-commit="onCommit"
    :on-cancel="onCancel"
  />
  <DefaultKeyInput
    v-else
    :model-value="modelValue"
    :path="path"
    :mode="mode"
    :existing-keys="existingKeys"
    :disabled="effectiveDisabled"
    :placeholder="effectivePlaceholder"
    :ui-options="effectiveUiOptions"
    :on-update="onUpdate"
    :on-commit="onCommit"
    :on-cancel="onCancel"
  />
</template>
