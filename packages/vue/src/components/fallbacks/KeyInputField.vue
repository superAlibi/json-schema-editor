<script setup lang="ts">
import type { KeyInputContext } from "@jse/core";
import { defineComponent } from "vue";
import { useEditorComponents } from "../../composables/useEditorComponents.ts";
import DefaultKeyInput from "./DefaultKeyInput.vue";

const props = defineProps<KeyInputContext>();
const registry = useEditorComponents();

const SlotRenderer = defineComponent({
  name: "KeyInputSlotRenderer",
  setup() {
    return () => {
      const slot = registry.value.keyInputSlot;
      if (slot) {
        return slot(props);
      }
      return null;
    };
  },
});
</script>

<template>
  <SlotRenderer v-if="registry.keyInputSlot" />
  <component
    v-else-if="registry.keyInput"
    :is="registry.keyInput"
    :model-value="modelValue"
    :path="path"
    :mode="mode"
    :existing-keys="existingKeys"
    :disabled="disabled"
    :placeholder="placeholder"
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
    :disabled="disabled"
    :placeholder="placeholder"
    :on-update="onUpdate"
    :on-commit="onCommit"
    :on-cancel="onCancel"
  />
</template>
