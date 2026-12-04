<script setup lang="ts">
import { computed } from "vue";
import { mergeThemeClass, useThemeClasses } from "../../composables/useThemeClasses.ts";

const props = withDefaults(
  defineProps<{
    id?: string;
    modelValue?: number | null;
    placeholder?: string;
    min?: number;
    max?: number;
    step?: number | string;
    disabled?: boolean;
    invalid?: boolean;
    class?: string;
  }>(),
  {
    modelValue: null,
    step: "any",
    disabled: false,
    invalid: false,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: number | null];
  blur: [event: FocusEvent];
  keydown: [event: KeyboardEvent];
}>();

const theme = useThemeClasses();

const classes = computed(() =>
  mergeThemeClass(
    props.invalid ? "jse-input jse-input-invalid" : "jse-input",
    theme.value.input,
    props.class,
  ),
);

const displayValue = computed(() => (props.modelValue === null ? "" : String(props.modelValue)));

const handleInput = (event: Event) => {
  const raw = (event.target as HTMLInputElement).value.trim();
  if (raw === "") {
    emit("update:modelValue", null);
    return;
  }
  const num = Number(raw);
  if (!Number.isNaN(num)) {
    emit("update:modelValue", num);
  }
};
</script>

<template>
  <input
    :id="id"
    type="number"
    :value="displayValue"
    :placeholder="placeholder"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :aria-invalid="invalid || undefined"
    :class="classes"
    @input="handleInput"
    @blur="emit('blur', $event)"
    @keydown="emit('keydown', $event)"
  />
</template>
