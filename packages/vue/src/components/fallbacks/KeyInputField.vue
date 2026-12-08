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

const forwarded = computed(
  (): KeyInputContext => ({
    modelValue: props.modelValue,
    path: props.path,
    mode: props.mode,
    existingKeys: props.existingKeys,
    disabled: effectiveDisabled.value,
    placeholder: effectivePlaceholder.value,
    uiOptions: effectiveUiOptions.value,
    title: props.title,
    description: props.description,
    onUpdate: props.onUpdate,
    onUpdateMeta: props.onUpdateMeta,
    onCommit: props.onCommit,
    onCancel: props.onCancel,
  }),
);

const SlotRenderer = defineComponent({
  name: "KeyInputSlotRenderer",
  setup() {
    return () => {
      const slot = registry.value.keyInputSlot;
      if (slot) {
        return slot(forwarded.value);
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
    :model-value="forwarded.modelValue"
    :path="forwarded.path"
    :mode="forwarded.mode"
    :existing-keys="forwarded.existingKeys"
    :disabled="forwarded.disabled"
    :placeholder="forwarded.placeholder"
    :ui-options="forwarded.uiOptions"
    :title="forwarded.title"
    :description="forwarded.description"
    :on-update="forwarded.onUpdate"
    :on-update-meta="forwarded.onUpdateMeta"
    :on-commit="forwarded.onCommit"
    :on-cancel="forwarded.onCancel"
  />
  <DefaultKeyInput
    v-else
    :model-value="forwarded.modelValue"
    :path="forwarded.path"
    :mode="forwarded.mode"
    :existing-keys="forwarded.existingKeys"
    :disabled="forwarded.disabled"
    :placeholder="forwarded.placeholder"
    :ui-options="forwarded.uiOptions"
    :title="forwarded.title"
    :description="forwarded.description"
    :on-update="forwarded.onUpdate"
    :on-update-meta="forwarded.onUpdateMeta"
    :on-commit="forwarded.onCommit"
    :on-cancel="forwarded.onCancel"
  />
</template>
