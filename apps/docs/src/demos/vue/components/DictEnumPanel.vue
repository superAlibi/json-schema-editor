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
} from "@jse-editor/core";
import { computed, useId } from "vue";
import DictOneOfImporter from "./DictOneOfImporter.vue";

/**
 * Host-owned enum typePanel: value-type select + DictOneOfImporter.
 * Replaces the whole Choice expansion panel via `typePanel` + `fieldTypeIs("enum")`
 * — no nested oneOfInput slot.
 */
const props = withDefaults(
  defineProps<{
    schema: JSONSchema;
    path: string[];
    readOnly?: boolean;
    uiOptions?: Record<string, unknown>;
  }>(),
  { readOnly: false },
);

const emit = defineEmits<{
  change: [schema: ObjectJSONSchema];
}>();

const valueTypeId = useId();
const valueType = computed<OneOfValueType>(() => getOneOfValueType(props.schema));
const oneOfOptions = computed<OneOfOption[]>(() => readOneOfOptions(props.schema));

const valueTypeOptions = [
  { label: "string", value: "string" },
  { label: "number", value: "number" },
  { label: "integer", value: "integer" },
  { label: "mixed", value: "mixed" },
];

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
  const normalized = newOptions ? normalizeOneOfOptions(newOptions, valueType.value) : [];
  emit("change", buildSchema(valueType.value, normalized));
};
</script>

<template>
  <div class="jse-stack" data-dict-enum-panel>
    <div v-if="!readOnly" class="jse-field">
      <label :for="valueTypeId" class="jse-label">Value type</label>
      <select
        :id="valueTypeId"
        class="jse-select"
        :value="valueType"
        data-dict-enum-value-type
        @change="handleValueTypeChange(($event.target as HTMLSelectElement).value)"
      >
        <option v-for="opt in valueTypeOptions" :key="opt.value" :value="opt.value">
          {{ opt.label }}
        </option>
      </select>
    </div>

    <DictOneOfImporter
      :options="oneOfOptions"
      :value-type="valueType"
      :path="path"
      :schema="schema"
      :read-only="readOnly"
      :ui-options="uiOptions"
      :on-update="handleBatchOneOfUpdate"
    />
  </div>
</template>
