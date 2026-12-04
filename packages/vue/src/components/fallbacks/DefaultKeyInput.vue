<script setup lang="ts">
import type { KeyInputContext } from "@jse/ui-schema";
import JseInput from "../primitives/JseInput.vue";

const props = defineProps<KeyInputContext>();

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === "Enter") {
    props.onCommit?.();
  } else if (event.key === "Escape") {
    props.onCancel?.();
  }
};

const handleBlur = () => {
  if (props.mode === "rename") {
    props.onCommit?.();
  }
};
</script>

<template>
  <JseInput
    :model-value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :autofocus="mode === 'rename'"
    data-jse-role="default-key-input"
    @update:model-value="onUpdate"
    @keydown="handleKeydown"
    @blur="handleBlur"
  />
</template>
