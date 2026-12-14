<script setup lang="ts">
import type { TitleInputContext } from "@jse-editor/ui-schema";
import Input from "../ui/Input.vue";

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
  <Input
    :model-value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :autofocus="mode === 'edit'"
    size="sm"
    variant="title"
    data-jse-role="default-title-input"
    @update:model-value="onUpdate"
    @keydown="handleKeydown"
    @blur="handleBlur"
  />
</template>
