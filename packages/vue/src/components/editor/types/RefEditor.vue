<script setup lang="ts">
import {
  isObjectSchema,
  type JSONSchema,
  type ObjectJSONSchema,
  type ValidationTreeNode,
} from "@jse/core";
import { computed, useId } from "vue";
import { useTranslation } from "../../../composables/useTranslation.ts";
import JseInput from "../../primitives/JseInput.vue";

const props = withDefaults(
  defineProps<{
    schema: JSONSchema;
    path: string[];
    readOnly?: boolean;
    validationNode?: ValidationTreeNode;
    depth?: number;
  }>(),
  { readOnly: false, depth: 0 },
);

const emit = defineEmits<{
  change: [schema: ObjectJSONSchema];
}>();

const t = useTranslation();
const refId = useId();

const refValue = computed(() =>
  isObjectSchema(props.schema) && typeof props.schema.$ref === "string" ? props.schema.$ref : "",
);

const handleRefChange = (value: string) => {
  const base =
    isObjectSchema(props.schema) ? { ...props.schema } : ({} as ObjectJSONSchema);
  delete base.type;
  delete base.oneOf;
  delete base.anyOf;
  delete base.allOf;
  delete base.enum;
  delete base.items;
  delete base.properties;
  emit("change", {
    ...base,
    $ref: value,
  });
};
</script>

<template>
  <div class="jse-stack" data-jse-editor="ref">
    <div class="jse-field">
      <label class="jse-label" :for="refId">{{ t.refTargetLabel }}</label>
      <JseInput
        :id="refId"
        :model-value="refValue"
        :placeholder="t.refTargetPlaceholder"
        :disabled="readOnly"
        @update:model-value="handleRefChange"
      />
    </div>
  </div>
</template>
