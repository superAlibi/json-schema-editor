<script setup lang="ts">
import { computed } from "vue";
import { mergeThemeClass, useThemeClasses } from "../../composables/useThemeClasses.ts";

const props = withDefaults(
  defineProps<{
    label: string;
    removable?: boolean;
    class?: string;
  }>(),
  { removable: false },
);

const emit = defineEmits<{
  remove: [];
}>();

const theme = useThemeClasses();
const classes = computed(() => mergeThemeClass("jse-chip", theme.value.chip, props.class));
</script>

<template>
  <span :class="classes">
    <span>{{ label }}</span>
    <button
      v-if="removable"
      type="button"
      class="jse-chip-remove"
      aria-label="Remove"
      @click="emit('remove')"
    >
      &times;
    </button>
  </span>
</template>
