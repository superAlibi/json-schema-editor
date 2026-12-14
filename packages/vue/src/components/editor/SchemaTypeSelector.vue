<script setup lang="ts">
import { type EditorFieldType, listEditorFieldTypes } from "@jse-editor/core";
import { computed } from "vue";
import { useEditorRenderers } from "../../composables/useEditorRenderers.ts";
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
const registry = useEditorRenderers();

const labelFor = (id: EditorFieldType): { label: string; description: string } => {
  switch (id) {
    case "string":
      return { label: t.value.fieldTypeTextLabel, description: t.value.fieldTypeTextDescription };
    case "number":
      return {
        label: t.value.fieldTypeNumberLabel,
        description: t.value.fieldTypeNumberDescription,
      };
    case "integer":
      return {
        label: t.value.fieldTypeIntegerLabel,
        description: t.value.fieldTypeIntegerDescription,
      };
    case "boolean":
      return {
        label: t.value.fieldTypeBooleanLabel,
        description: t.value.fieldTypeBooleanDescription,
      };
    case "enum":
      return { label: t.value.fieldTypeEnumLabel, description: t.value.fieldTypeEnumDescription };
    case "object":
      return {
        label: t.value.fieldTypeObjectLabel,
        description: t.value.fieldTypeObjectDescription,
      };
    case "array":
      return { label: t.value.fieldTypeArrayLabel, description: t.value.fieldTypeArrayDescription };
    case "oneOf":
      return { label: t.value.fieldTypeOneOfLabel, description: t.value.fieldTypeOneOfDescription };
    case "anyOf":
      return { label: t.value.fieldTypeAnyOfLabel, description: t.value.fieldTypeAnyOfDescription };
    case "allOf":
      return { label: t.value.fieldTypeAllOfLabel, description: t.value.fieldTypeAllOfDescription };
    case "ref":
      return { label: t.value.fieldTypeRefLabel, description: t.value.fieldTypeRefDescription };
    default:
      return { label: id, description: "" };
  }
};

const typeOptions = computed<TypeOption[]>(() =>
  listEditorFieldTypes({
    enableEnumType: registry.value.enableEnumType,
    disabledFieldTypes: registry.value.disabledFieldTypes,
    includeNull: false,
  }).map((id) => ({ id, ...labelFor(id) })),
);
</script>

<template>
  <div class="jse-type-grid" role="radiogroup">
    <button
      v-for="type in typeOptions"
      :key="type.id"
      type="button"
      role="radio"
      :aria-checked="modelValue === type.id"
      :title="type.description"
      class="jse-type-card"
      :class="{ 'jse-type-card-active': modelValue === type.id }"
      :data-jse-selector-type="type.id"
      @click="emit('update:modelValue', type.id)"
    >
      <span class="jse-type-card-title">{{ type.label }}</span>
    </button>
  </div>
</template>
