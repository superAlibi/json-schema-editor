<script setup lang="ts">
import { type EditorFieldType, listEditorFieldTypes } from "@jse/core";
import type { JSONSchema } from "@jse/core";
import { computed } from "vue";
import {
  dispatchAtPath,
  resolvePathUiSchema,
  useEditorRenderers,
} from "../../composables/useEditorRenderers.ts";

const props = withDefaults(
  defineProps<{
    modelValue: EditorFieldType;
    path: string[];
    readOnly?: boolean;
    schema?: JSONSchema;
  }>(),
  { readOnly: false },
);

const emit = defineEmits<{
  "update:modelValue": [value: EditorFieldType];
}>();

const registry = useEditorRenderers();
const uiNode = computed(() => resolvePathUiSchema(registry.value, props.path));
const entry = computed(() =>
  dispatchAtPath(registry.value, {
    slot: "typeSelector",
    path: props.path,
    schema: props.schema ?? { type: "object" },
    fieldType: props.modelValue,
    uiNode: uiNode.value,
  }),
);

const effectiveReadOnly = computed(() => Boolean(props.readOnly || uiNode.value["ui:readonly"]));
const typeOptions = computed(() =>
  listEditorFieldTypes({
    enableEnumType: registry.value.enableEnumType,
    disabledFieldTypes: registry.value.disabledFieldTypes,
    includeNull: true,
  }),
);

const handleUpdate = (nextType: EditorFieldType) => {
  emit("update:modelValue", nextType);
};
</script>

<template>
  <component
    v-if="entry"
    :is="entry.renderer"
    :model-value="modelValue"
    :options="typeOptions"
    :path="path"
    :read-only="effectiveReadOnly"
    :ui-options="uiNode['ui:options']"
    :on-update="handleUpdate"
    @update:model-value="handleUpdate"
  />
</template>
