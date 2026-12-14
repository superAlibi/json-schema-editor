<script setup lang="ts">
import type { KeyInputContext } from "@jse-editor/ui-schema";
import Input from "../ui/Input.vue";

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
  <div data-jse-role="nuxtui-key-input">
    <Input
      :model-value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :autofocus="mode === 'rename'"
      size="sm"
      @update:model-value="onUpdate"
      @keydown="handleKeydown"
      @blur="handleBlur"
    />
  </div>
</template>
