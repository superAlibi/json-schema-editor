<script setup lang="ts">
import {
  type EnumValueType,
  getEnumValueType,
  isBooleanSchema,
  type JSONSchema,
  normalizeEnumValues,
  type ObjectJSONSchema,
  type ValidationTreeNode,
  withObjectSchema,
} from "@jse/core";
import { computed, useId } from "vue";
import { useTranslation } from "../../../composables/useTranslation.ts";
import EnumInputField from "../../fallbacks/EnumInputField.vue";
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

const valueType = computed<EnumValueType>(() => getEnumValueType(props.schema));

const enumValues = computed<unknown[]>(() =>
  withObjectSchema(props.schema, (s) => (Array.isArray(s.enum) ? s.enum : []), []),
);

const valueTypeOptions = computed(() => [
  { label: t.value.enumValueTypeString, value: "string" },
  { label: t.value.enumValueTypeNumber, value: "number" },
  { label: t.value.enumValueTypeInteger, value: "integer" },
  { label: t.value.enumValueTypeMixed, value: "mixed" },
]);

const buildSchema = (nextType: EnumValueType, nextValues: unknown[]): ObjectJSONSchema => {
  const base: Record<string, unknown> = isBooleanSchema(props.schema)
    ? {}
    : JSON.parse(JSON.stringify(props.schema));

  if (nextType === "mixed") {
    delete base.type;
  } else {
    base.type = nextType;
  }

  base.enum = nextValues;
  return base as ObjectJSONSchema;
};

const handleValueTypeChange = (raw: string) => {
  const nextType = raw as EnumValueType;
  const coerced = normalizeEnumValues(enumValues.value, nextType);
  emit("change", buildSchema(nextType, coerced));
};

const handleBatchEnumUpdate = (newValues: unknown[] | undefined) => {
  // Keep `enum: []` in dedicated enum mode so the field stays in enum mode when cleared.
  const normalized = newValues ? normalizeEnumValues(newValues, valueType.value) : [];
  emit("change", buildSchema(valueType.value, normalized));
};
</script>

<template>
  <div class="jse-stack" data-jse-editor="enum">
    <p
      v-if="readOnly && enumValues.length === 0"
      class="jse-muted"
      style="font-style: italic; margin: 0;"
    >
      {{ t.enumNoConstraint }}
    </p>

    <div v-if="!readOnly" class="jse-field">
      <label :for="valueTypeId" class="jse-label">{{ t.enumValueTypeLabel }}</label>
      <JseSelect
        :id="valueTypeId"
        :model-value="valueType"
        :options="valueTypeOptions"
        :disabled="readOnly"
        @update:model-value="handleValueTypeChange"
      />
    </div>

    <div v-if="!readOnly || enumValues.length > 0" class="jse-field">
      <span class="jse-label">{{ t.enumAllowedValuesLabel }}</span>
      <EnumInputField
        :values="enumValues"
        :value-type="valueType"
        :path="path"
        :schema="schema"
        :read-only="readOnly"
        :on-update="handleBatchEnumUpdate"
      />
    </div>
  </div>
</template>
