<script setup lang="ts">
import type { TitleInputContext } from "@jse/ui-schema";
import { computed, defineComponent } from "vue";
import {
  resolvePathUiSchema,
  resolveTitleWidget,
  useEditorComponents,
} from "../../composables/useEditorComponents.ts";
import DefaultTitleInput from "./DefaultTitleInput.vue";

const props = defineProps<TitleInputContext>();
const registry = useEditorComponents();

const uiNode = computed(() => resolvePathUiSchema(registry.value, props.path));
const resolvedWidget = computed(() => resolveTitleWidget(registry.value, props.path));
const effectiveDisabled = computed(() => Boolean(props.disabled || uiNode.value["ui:readonly"]));
const effectivePlaceholder = computed(() => uiNode.value["ui:placeholder"] ?? props.placeholder);
const effectiveUiOptions = computed(() =>
  uiNode.value["ui:options"] || props.uiOptions
    ? { ...(uiNode.value["ui:options"] ?? {}), ...(props.uiOptions ?? {}) }
    : undefined,
);

const SlotRenderer = defineComponent({
  name: "TitleInputSlotRenderer",
  setup() {
    return () => {
      const slot = registry.value.titleInputSlot;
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
  <SlotRenderer v-if="registry.titleInputSlot" />
  <component
    v-else-if="resolvedWidget"
    :is="resolvedWidget"
    :model-value="modelValue"
    :path="path"
    :mode="mode"
    :disabled="effectiveDisabled"
    :placeholder="effectivePlaceholder"
    :ui-options="effectiveUiOptions"
    :on-update="onUpdate"
    :on-commit="onCommit"
    :on-cancel="onCancel"
  />
  <DefaultTitleInput
    v-else
    :model-value="modelValue"
    :path="path"
    :mode="mode"
    :disabled="effectiveDisabled"
    :placeholder="effectivePlaceholder"
    :ui-options="effectiveUiOptions"
    :on-update="onUpdate"
    :on-commit="onCommit"
    :on-cancel="onCancel"
  />
</template>
