<script setup lang="ts">
import { computed } from "vue";
import { mergeThemeClass, useThemeClasses } from "../../composables/useThemeClasses.ts";

const props = withDefaults(
  defineProps<{
    variant?: "default" | "primary" | "danger";
    class?: string;
  }>(),
  { variant: "default" },
);

const theme = useThemeClasses();

const classes = computed(() => {
  const variantClass =
    props.variant === "danger"
      ? "jse-badge-danger"
      : props.variant === "primary"
        ? "jse-badge-primary"
        : "";
  return mergeThemeClass(`jse-badge ${variantClass}`.trim(), theme.value.badge, props.class);
});
</script>

<template>
  <span :class="classes">
    <slot />
  </span>
</template>
