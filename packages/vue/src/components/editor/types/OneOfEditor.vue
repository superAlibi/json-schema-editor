<script setup lang="ts">
import {
  buildOneOfSchema,
  getOneOfValueType,
  isBooleanSchema,
  type JSONSchema,
  normalizeOneOfOptions,
  type ObjectJSONSchema,
  type OneOfOption,
  type OneOfValueType,
  readOneOfOptions,
  type ValidationTreeNode,
} from "@jse/core";
import { computed, useId } from "vue";
import { useTranslation } from "../../../composables/useTranslation.ts";
import DefaultOneOfInput from "../../fallbacks/DefaultOneOfInput.vue";
import JseSelect from "../../primitives/JseSelect.vue";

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
const valueTypeId = useId();

const valueType = computed<OneOfValueType>(() => getOneOfValueType(props.schema));

const oneOfOptions = computed<OneOfOption[]>(() => readOneOfOptions(props.schema));

const valueTypeOptions = computed(() => [
  { label: t.value.oneOfValueTypeString, value: "string" },
  { label: t.value.oneOfValueTypeNumber, value: "number" },
  { label: t.value.oneOfValueTypeInteger, value: "integer" },
  { label: t.value.oneOfValueTypeMixed, value: "mixed" },
]);

const buildSchema = (nextType: OneOfValueType, nextOptions: OneOfOption[]): ObjectJSONSchema => {
  const description = isBooleanSchema(props.schema)
    ? undefined
    : (props.schema as ObjectJSONSchema).description;
  return buildOneOfSchema(nextOptions, nextType, {
    ...(description ? { description } : {}),
  });
};

const handleValueTypeChange = (raw: string) => {
  const nextType = raw as OneOfValueType;
  const coerced = normalizeOneOfOptions(oneOfOptions.value, nextType);
  emit("change", buildSchema(nextType, coerced));
};

const handleBatchOneOfUpdate = (newOptions: OneOfOption[] | undefined) => {
  // Keep `oneOf: []` in dedicated oneOf mode so the field stays in oneOf mode when cleared.
  const normalized = newOptions ? normalizeOneOfOptions(newOptions, valueType.value) : [];
  emit("change", buildSchema(valueType.value, normalized));
};
</script>

<template>
  <div class="jse-stack" data-jse-editor="oneof">
    <p
      v-if="readOnly && oneOfOptions.length === 0"
      class="jse-muted"
      style="font-style: italic; margin: 0;"
    >
      {{ t.oneOfNoConstraint }}
    </p>

    <div v-if="!readOnly" class="jse-field">
      <label :for="valueTypeId" class="jse-label">{{ t.oneOfValueTypeLabel }}</label>
      <JseSelect
        :id="valueTypeId"
        :model-value="valueType"
        :options="valueTypeOptions"
        :disabled="readOnly"
        @update:model-value="handleValueTypeChange"
      />
    </div>

    <div v-if="!readOnly || oneOfOptions.length > 0" class="jse-field">
      <span class="jse-label">{{ t.oneOfAllowedValuesLabel }}</span>
      <DefaultOneOfInput
        :options="oneOfOptions"
        :value-type="valueType"
        :path="path"
        :schema="schema"
        :read-only="readOnly"
        :on-update="handleBatchOneOfUpdate"
      />
    </div>
  </div>
</template>
