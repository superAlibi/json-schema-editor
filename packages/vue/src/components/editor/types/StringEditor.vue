<script setup lang="ts">
import {
  isBooleanSchema,
  type JSONSchema,
  type ObjectJSONSchema,
  type ValidationTreeNode,
  withObjectSchema,
} from "@jse/core";
import { computed, useId } from "vue";
import { useTranslation } from "../../../composables/useTranslation.ts";
import EnumInputField from "../../fallbacks/EnumInputField.vue";
import JseInput from "../../primitives/JseInput.vue";
import JseNumberInput from "../../primitives/JseNumberInput.vue";
import JseSelect from "../../primitives/JseSelect.vue";

type StringProperty = "enum" | "minLength" | "maxLength" | "pattern" | "format";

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
const minLengthId = useId();
const maxLengthId = useId();
const patternId = useId();
const formatId = useId();

const minLength = computed(() => withObjectSchema(props.schema, (s) => s.minLength ?? null, null));
const maxLength = computed(() => withObjectSchema(props.schema, (s) => s.maxLength ?? null, null));
const pattern = computed(() => withObjectSchema(props.schema, (s) => s.pattern ?? "", ""));
const format = computed(() => withObjectSchema(props.schema, (s) => s.format || "none", "none"));
const enumValues = computed(() =>
  withObjectSchema(props.schema, (s) => (Array.isArray(s.enum) ? s.enum : []), []),
);

const handleValidationChange = (property: StringProperty, value: unknown) => {
  const baseSchema: Record<string, unknown> = isBooleanSchema(props.schema)
    ? { type: "string" }
    : JSON.parse(JSON.stringify(props.schema));

  if (value === undefined) {
    delete baseSchema[property];
  } else {
    baseSchema[property] = value;
  }

  emit("change", {
    ...baseSchema,
    type: "string",
  } as ObjectJSONSchema);
};

const handleBatchEnumUpdate = (newValues: unknown[] | undefined) => {
  if (!newValues || newValues.length === 0) {
    handleValidationChange("enum", undefined);
    return;
  }
  handleValidationChange("enum", newValues);
};

const minMaxError = computed(
  () => props.validationNode?.validation.errors?.find((err) => err.path[0] === "length")?.message,
);
const minLengthError = computed(
  () =>
    props.validationNode?.validation.errors?.find((err) => err.path[0] === "minLength")?.message,
);
const maxLengthError = computed(
  () =>
    props.validationNode?.validation.errors?.find((err) => err.path[0] === "maxLength")?.message,
);

const formatOptions = computed(() => [
  { label: t.value.stringFormatNone, value: "none" },
  { label: t.value.stringFormatDateTime, value: "date-time" },
  { label: t.value.stringFormatDate, value: "date" },
  { label: t.value.stringFormatTime, value: "time" },
  { label: t.value.stringFormatEmail, value: "email" },
  { label: t.value.stringFormatUri, value: "uri" },
  { label: t.value.stringFormatUuid, value: "uuid" },
  { label: t.value.stringFormatHostname, value: "hostname" },
  { label: t.value.stringFormatIpv4, value: "ipv4" },
  { label: t.value.stringFormatIpv6, value: "ipv6" },
]);

const hasAnyConstraint = computed(
  () =>
    minLength.value !== null ||
    maxLength.value !== null ||
    pattern.value !== "" ||
    format.value !== "none" ||
    enumValues.value.length > 0,
);
</script>

<template>
  <div class="jse-stack">
    <p v-if="readOnly && !hasAnyConstraint" class="jse-muted" style="font-style: italic; margin: 0;">
      {{ t.stringNoConstraint }}
    </p>

    <div v-if="!readOnly || minLength !== null || maxLength !== null" class="jse-grid-2">
      <div v-if="!readOnly || minLength !== null" class="jse-field">
        <label :for="minLengthId" class="jse-label">{{ t.stringMinimumLengthLabel }}</label>
        <JseNumberInput
          :id="minLengthId"
          :model-value="minLength"
          :placeholder="t.stringMinimumLengthPlaceholder"
          :min="0"
          :step="1"
          :disabled="readOnly"
          :invalid="!!minMaxError || !!minLengthError"
          @update:model-value="(v) => handleValidationChange('minLength', v ?? undefined)"
        />
      </div>

      <div v-if="!readOnly || maxLength !== null" class="jse-field">
        <label :for="maxLengthId" class="jse-label">{{ t.stringMaximumLengthLabel }}</label>
        <JseNumberInput
          :id="maxLengthId"
          :model-value="maxLength"
          :placeholder="t.stringMaximumLengthPlaceholder"
          :min="0"
          :step="1"
          :disabled="readOnly"
          :invalid="!!minMaxError || !!maxLengthError"
          @update:model-value="(v) => handleValidationChange('maxLength', v ?? undefined)"
        />
      </div>
    </div>

    <div v-if="minMaxError || minLengthError || maxLengthError" class="jse-error">
      {{ [minMaxError, minLengthError, maxLengthError].filter(Boolean).join(" ") }}
    </div>

    <div v-if="!readOnly || pattern !== ''" class="jse-field">
      <label :for="patternId" class="jse-label">{{ t.stringPatternLabel }}</label>
      <JseInput
        :id="patternId"
        :model-value="pattern"
        :placeholder="t.stringPatternPlaceholder"
        :disabled="readOnly"
        @update:model-value="(v) => handleValidationChange('pattern', v || undefined)"
      />
    </div>

    <div v-if="!readOnly || format !== 'none'" class="jse-field">
      <label :for="formatId" class="jse-label">{{ t.stringFormatLabel }}</label>
      <JseSelect
        :id="formatId"
        :model-value="format"
        :options="formatOptions"
        :disabled="readOnly"
        @update:model-value="(v) => handleValidationChange('format', v === 'none' ? undefined : v)"
      />
    </div>

    <div v-if="!readOnly || enumValues.length > 0" class="jse-field jse-section-divider">
      <span class="jse-label">{{ t.stringAllowedValuesEnumLabel }}</span>
      <EnumInputField
        :values="enumValues"
        value-type="string"
        :path="path"
        :schema="schema"
        :read-only="readOnly"
        :on-update="handleBatchEnumUpdate"
      />
    </div>
  </div>
</template>
