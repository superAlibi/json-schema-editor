<script setup lang="ts">
import { computed } from "vue";
import { mergeThemeClass, useThemeClasses } from "../../composables/useThemeClasses.ts";

export interface SelectOption {
  label: string;
  value: string;
}

const props = withDefaults(
  defineProps<{
    id?: string;
    modelValue: string;
    options: SelectOption[];
    disabled?: boolean;
    compact?: boolean;
    ariaLabel?: string;
    class?: string;
  }>(),
  {
    disabled: false,
    compact: false,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const theme = useThemeClasses();

const classes = computed(() =>
  mergeThemeClass(
    props.compact ? "jse-select jse-select-compact" : "jse-select",
    theme.value.select,
    props.class,
  ),
);

const handleChange = (event: Event) => {
  emit("update:modelValue", (event.target as HTMLSelectElement).value);
};
</script>

<template>
  <select
    :id="id"
    :value="modelValue"
    :disabled="disabled"
    :aria-label="ariaLabel"
    :class="classes"
    @change="handleChange"
  >
    <option v-for="opt in options" :key="opt.value" :value="opt.value">
      {{ opt.label }}
    </option>
  </select>
</template>
