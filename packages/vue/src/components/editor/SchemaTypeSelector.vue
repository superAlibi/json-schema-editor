<script setup lang="ts">
import type { EditorFieldType } from "@jse/core";
import { computed } from "vue";
import { useEditorComponents } from "../../composables/useEditorComponents.ts";
import { useTranslation } from "../../composables/useTranslation.ts";

interface TypeOption {
  id: EditorFieldType;
  label: string;
  description: string;
}

defineProps<{
  modelValue: EditorFieldType;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: EditorFieldType];
}>();

const t = useTranslation();
const registry = useEditorComponents();

const typeOptions = computed<TypeOption[]>(() => {
  const options: TypeOption[] = [
    {
      id: "string",
      label: t.value.fieldTypeTextLabel,
      description: t.value.fieldTypeTextDescription,
    },
    {
      id: "number",
      label: t.value.fieldTypeNumberLabel,
      description: t.value.fieldTypeNumberDescription,
    },
    {
      id: "integer",
      label: t.value.fieldTypeIntegerLabel,
      description: t.value.fieldTypeIntegerDescription,
    },
    {
      id: "boolean",
      label: t.value.fieldTypeBooleanLabel,
      description: t.value.fieldTypeBooleanDescription,
    },
    {
      id: "object",
      label: t.value.fieldTypeObjectLabel,
      description: t.value.fieldTypeObjectDescription,
    },
    {
      id: "array",
      label: t.value.fieldTypeArrayLabel,
      description: t.value.fieldTypeArrayDescription,
    },
  ];

  if (registry.value.enableOneOfType) {
    options.splice(4, 0, {
      id: "oneOf",
      label: t.value.fieldTypeOneOfLabel,
      description: t.value.fieldTypeOneOfDescription,
    });
  }

  return options;
});
</script>

<template>
  <div class="jse-type-grid" role="radiogroup">
    <button
      v-for="type in typeOptions"
      :key="type.id"
      type="button"
      role="radio"
      :aria-checked="modelValue === type.id"
      class="jse-type-card"
      :class="{ 'is-selected': modelValue === type.id }"
      :data-jse-selector-type="type.id"
      @click="emit('update:modelValue', type.id)"
    >
      <span class="jse-type-card-title">{{ type.label }}</span>
      <span class="jse-type-card-desc">{{ type.description }}</span>
    </button>
  </div>
</template>
