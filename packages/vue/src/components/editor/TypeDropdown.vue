<script setup lang="ts">
import { type EditorFieldType, getTypeBadgeClass, getTypeLabel } from "@jse/core";
import { ChevronDown } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useEditorComponents } from "../../composables/useEditorComponents.ts";
import { mergeThemeClass, useThemeClasses } from "../../composables/useThemeClasses.ts";
import { useTranslation } from "../../composables/useTranslation.ts";

const props = withDefaults(
  defineProps<{
    modelValue: EditorFieldType;
    readOnly?: boolean;
  }>(),
  { readOnly: false },
);

const emit = defineEmits<{
  "update:modelValue": [value: EditorFieldType];
}>();

const t = useTranslation();
const registry = useEditorComponents();
const theme = useThemeClasses();

const isOpen = ref(false);
const containerRef = ref<HTMLElement | null>(null);

const typeOptions = computed<EditorFieldType[]>(() => {
  const base: EditorFieldType[] = [
    "string",
    "number",
    "integer",
    "boolean",
    "object",
    "array",
    "null",
    "oneOf",
    "anyOf",
    "allOf",
  ];
  if (registry.value.enableEnumType) {
    base.splice(4, 0, "enum");
  }
  return base;
});

const toggleOpen = () => {
  if (props.readOnly) return;
  isOpen.value = !isOpen.value;
};

const selectType = (type: EditorFieldType) => {
  emit("update:modelValue", type);
  isOpen.value = false;
};

const handleOutsideClick = (event: MouseEvent) => {
  if (!isOpen.value) return;
  const target = event.target as Node | null;
  if (containerRef.value && target && !containerRef.value.contains(target)) {
    isOpen.value = false;
  }
};

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === "Escape") {
    isOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener("mousedown", handleOutsideClick);
});

onBeforeUnmount(() => {
  document.removeEventListener("mousedown", handleOutsideClick);
});
</script>

<template>
  <div ref="containerRef" class="jse-dropdown" @keydown="handleKeydown">
    <button
      type="button"
      :class="
        mergeThemeClass(
          `jse-badge ${getTypeBadgeClass(modelValue)} ${readOnly ? '' : 'jse-type-trigger'}`.trim(),
          theme.badge,
        )
      "
      :disabled="readOnly"
      :aria-expanded="isOpen"
      aria-haspopup="listbox"
      data-jse-type-trigger
      @click.stop="toggleOpen"
    >
      <span>{{ getTypeLabel(t, modelValue) }}</span>
      <ChevronDown v-if="!readOnly" :size="12" aria-hidden="true" />
    </button>

    <div v-if="isOpen" class="jse-dropdown-menu" role="listbox">
      <button
        v-for="option in typeOptions"
        :key="option"
        type="button"
        role="option"
        :aria-selected="option === modelValue"
        class="jse-dropdown-item"
        :class="{ 'is-active': option === modelValue }"
        :data-jse-type-option="option"
        @click.stop="selectType(option)"
      >
        <span class="jse-badge" :class="getTypeBadgeClass(option)">
          {{ getTypeLabel(t, option) }}
        </span>
      </button>
    </div>
  </div>
</template>
