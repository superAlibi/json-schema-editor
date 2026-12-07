<script setup lang="ts">
import type { EditorFieldType } from "@jse/core";
import { computed } from "vue";
import {
  resolvePathUiSchema,
  resolveTypeWidget,
  useEditorComponents,
} from "../../composables/useEditorComponents.ts";
import TypeDropdown from "../editor/TypeDropdown.vue";

const props = withDefaults(
  defineProps<{
    modelValue: EditorFieldType;
    path: string[];
    readOnly?: boolean;
  }>(),
  { readOnly: false },
);

const emit = defineEmits<{
  "update:modelValue": [value: EditorFieldType];
}>();

const registry = useEditorComponents();

const uiNode = computed(() => resolvePathUiSchema(registry.value, props.path));
const resolvedWidget = computed(() => resolveTypeWidget(registry.value, props.path));
const effectiveReadOnly = computed(() => Boolean(props.readOnly || uiNode.value["ui:readonly"]));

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

const handleUpdate = (nextType: EditorFieldType) => {
  emit("update:modelValue", nextType);
};
</script>

<template>
  <component
    v-if="resolvedWidget"
    :is="resolvedWidget"
    :model-value="modelValue"
    :options="typeOptions"
    :path="path"
    :read-only="effectiveReadOnly"
    :ui-options="uiNode['ui:options']"
    :on-update="handleUpdate"
  />
  <TypeDropdown
    v-else
    :model-value="modelValue"
    :read-only="effectiveReadOnly"
    @update:model-value="handleUpdate"
  />
</template>
