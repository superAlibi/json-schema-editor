<script setup lang="ts">
import { cn } from "@jse-editor/core";
import { computed, onMounted, ref } from "vue";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    type?: string;
    placeholder?: string;
    disabled?: boolean;
    autofocus?: boolean;
    invalid?: boolean;
    size?: "default" | "sm";
    variant?: "default" | "title" | "soft";
    class?: string;
    /** Host marker for tests / selectors (e.g. default-key-input). */
    dataJseRole?: string;
  }>(),
  {
    modelValue: "",
    type: "text",
    disabled: false,
    autofocus: false,
    invalid: false,
    size: "default",
    variant: "default",
    dataJseRole: "nuxtui-input",
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  blur: [event: FocusEvent];
  focus: [event: FocusEvent];
  keydown: [event: KeyboardEvent];
}>();

const inputEl = ref<HTMLInputElement | null>(null);

const classes = computed(() => cn("jse-nuxtui-input", props.class));

onMounted(() => {
  if (props.autofocus && inputEl.value) {
    inputEl.value.focus();
    inputEl.value.select();
  }
});
</script>

<template>
  <input
    ref="inputEl"
    :type="type"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :class="classes"
    :data-size="size"
    :data-variant="variant"
    :data-invalid="invalid || undefined"
    :data-jse-role="dataJseRole"
    @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    @blur="emit('blur', $event)"
    @focus="emit('focus', $event)"
    @keydown="emit('keydown', $event)"
  />
</template>
