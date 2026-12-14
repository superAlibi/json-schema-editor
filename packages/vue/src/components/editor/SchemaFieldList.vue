<script setup lang="ts">
import {
  buildValidationTree,
  getSchemaProperties,
  type JSONSchema,
  type ValidationTreeNode,
} from "@jse-editor/core";
import { computed } from "vue";
import { useSchemaStore } from "../../composables/useSchemaStore.ts";
import { useTranslation } from "../../composables/useTranslation.ts";
import SchemaPropertyEditor from "./SchemaPropertyEditor.vue";

const props = withDefaults(
  defineProps<{
    readOnly?: boolean;
    validationNode?: ValidationTreeNode;
  }>(),
  { readOnly: false },
);

const store = useSchemaStore();
const t = useTranslation();

const properties = computed(() => getSchemaProperties(store.schema.value));

const rootValidationNode = computed<ValidationTreeNode>(() => {
  if (props.validationNode) return props.validationNode;
  return buildValidationTree(store.schema.value as JSONSchema, t.value);
});
</script>

<template>
  <div class="jse-stack">
    <SchemaPropertyEditor
      v-for="property in properties"
      :key="property.name"
      :read-only="readOnly"
      :path="[]"
      :name="property.name"
      :schema="property.schema"
      :required="property.required"
      :validation-node="rootValidationNode.children[property.name]"
      :depth="0"
    />
  </div>
</template>
