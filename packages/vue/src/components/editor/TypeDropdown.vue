<script setup lang="ts">
import {
  type EditorFieldType,
  getTypeBadgeClass,
  getTypeLabel,
  listEditorFieldTypes,
} from "@jse/core";
import { ChevronDown } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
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
const triggerRef = ref<HTMLButtonElement | null>(null);
const menuStyle = ref<Record<string, string>>({});

const typeOptions = computed<EditorFieldType[]>(() =>
  listEditorFieldTypes({
    enableEnumType: registry.value.enableEnumType,
    disabledFieldTypes: registry.value.disabledFieldTypes,
    includeNull: true,
  }),
);

const updateMenuPosition = () => {
  const trigger = triggerRef.value;
  if (!trigger) return;

  const rect = trigger.getBoundingClientRect();
  const menuWidth = 140;
  const viewportPadding = 8;
  const gap = 4;

  let left = rect.right - menuWidth;
  left = Math.max(viewportPadding, Math.min(left, window.innerWidth - menuWidth - viewportPadding));

  const spaceBelow = window.innerHeight - rect.bottom - viewportPadding;
  const spaceAbove = rect.top - viewportPadding;
  const preferBelow = spaceBelow >= 180 || spaceBelow >= spaceAbove;

  if (preferBelow) {
    menuStyle.value = {
      position: "fixed",
      top: `${rect.bottom + gap}px`,
      left: `${left}px`,
      width: `${menuWidth}px`,
      maxHeight: `${Math.max(120, spaceBelow)}px`,
    };
  } else {
    menuStyle.value = {
      position: "fixed",
      bottom: `${window.innerHeight - rect.top + gap}px`,
      left: `${left}px`,
      width: `${menuWidth}px`,
      maxHeight: `${Math.max(120, spaceAbove)}px`,
    };
  }
};

const toggleOpen = async () => {
  if (props.readOnly) return;
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    await nextTick();
    updateMenuPosition();
  }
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

const handleViewportChange = () => {
  if (!isOpen.value) return;
  updateMenuPosition();
};

watch(isOpen, (open) => {
  if (open) {
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);
  } else {
    window.removeEventListener("resize", handleViewportChange);
    window.removeEventListener("scroll", handleViewportChange, true);
  }
});

onMounted(() => {
  document.addEventListener("mousedown", handleOutsideClick);
});

onBeforeUnmount(() => {
  document.removeEventListener("mousedown", handleOutsideClick);
  window.removeEventListener("resize", handleViewportChange);
  window.removeEventListener("scroll", handleViewportChange, true);
});
</script>

<template>
  <div ref="containerRef" class="jse-dropdown" @keydown="handleKeydown">
    <button
      ref="triggerRef"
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

    <div
      v-if="isOpen"
      class="jse-dropdown-menu"
      role="listbox"
      :style="menuStyle"
    >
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
