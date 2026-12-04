<script setup lang="ts">
import { computed } from "vue";
import { mergeThemeClass, useThemeClasses } from "../../composables/useThemeClasses.ts";

const props = withDefaults(
  defineProps<{
    type?: "button" | "submit" | "reset";
    variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
    size?: "sm" | "md" | "icon";
    disabled?: boolean;
    class?: string;
  }>(),
  {
    type: "button",
    variant: "primary",
    size: "md",
    disabled: false,
  },
);

const theme = useThemeClasses();

const classes = computed(() => {
  const variantClass =
    props.variant === "primary"
      ? "jse-btn-primary"
      : props.variant === "secondary"
        ? "jse-btn-secondary"
        : props.variant === "ghost"
          ? "jse-btn-ghost"
          : props.variant === "danger"
            ? "jse-btn-danger"
            : "";
  const sizeClass =
    props.size === "sm" ? "jse-btn-sm" : props.size === "icon" ? "jse-btn-icon" : "";
  const slotOverride = props.variant === "primary" ? theme.value.buttonPrimary : theme.value.button;

  return mergeThemeClass(`jse-btn ${variantClass} ${sizeClass}`.trim(), slotOverride, props.class);
});
</script>

<template>
  <button :type="type" :disabled="disabled" :class="classes">
    <slot />
  </button>
</template>
