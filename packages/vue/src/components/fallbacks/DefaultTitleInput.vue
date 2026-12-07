<script setup lang="ts">
import type { TitleInputContext } from "@jse/ui-schema";
import JseInput from "../primitives/JseInput.vue";

const props = defineProps<TitleInputContext>();

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === "Enter") {
    props.onCommit?.();
  } else if (event.key === "Escape") {
    props.onCancel?.();
  }
};

const handleBlur = () => {
  if (props.mode === "edit") {
    props.onCommit?.();
  }
};
</script>

<template>
  <JseInput
    :model-value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :autofocus="mode === 'edit'"
    class="jse-title-input"
    data-jse-role="default-title-input"
    @update:model-value="onUpdate"
    @keydown="handleKeydown"
    @blur="handleBlur"
  />
</template>
