<script setup lang="ts">
import { X } from "lucide-vue-next";
import { computed, onBeforeUnmount, watch } from "vue";
import { mergeThemeClass, useThemeClasses } from "../../composables/useThemeClasses.ts";

const props = withDefaults(
  defineProps<{
    visible: boolean;
    title?: string;
    description?: string;
    class?: string;
  }>(),
  { visible: false },
);

const emit = defineEmits<{
  "update:visible": [value: boolean];
}>();

const theme = useThemeClasses();
const dialogClasses = computed(() =>
  mergeThemeClass("jse-dialog", theme.value.dialog, props.class),
);

const close = () => {
  emit("update:visible", false);
};

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === "Escape") {
    close();
  }
};

watch(
  () => props.visible,
  (isOpen) => {
    if (typeof document === "undefined") return;
    if (isOpen) {
      document.addEventListener("keydown", onKeydown);
    } else {
      document.removeEventListener("keydown", onKeydown);
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  if (typeof document !== "undefined") {
    document.removeEventListener("keydown", onKeydown);
  }
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="jse-dialog-backdrop"
      role="dialog"
      aria-modal="true"
      @click.self="close"
    >
      <div :class="dialogClasses">
        <div class="jse-dialog-header">
          <div style="flex: 1 1 auto;">
            <slot name="header">
              <h3 v-if="title" class="jse-header-title">{{ title }}</h3>
              <p v-if="description" class="jse-muted" style="margin: 0.25rem 0 0;">
                {{ description }}
              </p>
            </slot>
          </div>
          <button type="button" class="jse-icon-btn" aria-label="Close" @click="close">
            <X :size="16" />
          </button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
