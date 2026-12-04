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
import JseNumberInput from "../../primitives/JseNumberInput.vue";

type NumberProperty =
  | "minimum"
  | "maximum"
  | "exclusiveMinimum"
  | "exclusiveMaximum"
  | "multipleOf"
  | "enum";

const props = withDefaults(
  defineProps<{
    schema: JSONSchema;
    path: string[];
    readOnly?: boolean;
    validationNode?: ValidationTreeNode;
    depth?: number;
    integer?: boolean;
  }>(),
  { readOnly: false, depth: 0, integer: false },
);

const emit = defineEmits<{
  change: [schema: ObjectJSONSchema];
}>();

const t = useTranslation();
const minimumId = useId();
const maximumId = useId();
const exclusiveMinId = useId();
const exclusiveMaxId = useId();
const multipleOfId = useId();

const minimum = computed(() => withObjectSchema(props.schema, (s) => s.minimum ?? null, null));
const maximum = computed(() => withObjectSchema(props.schema, (s) => s.maximum ?? null, null));
const exclusiveMinimum = computed(() =>
  withObjectSchema(props.schema, (s) => s.exclusiveMinimum ?? null, null),
);
const exclusiveMaximum = computed(() =>
  withObjectSchema(props.schema, (s) => s.exclusiveMaximum ?? null, null),
);
const multipleOf = computed(() =>
  withObjectSchema(props.schema, (s) => s.multipleOf ?? null, null),
);
const enumValues = computed(() =>
  withObjectSchema(props.schema, (s) => (Array.isArray(s.enum) ? s.enum : []), []),
);

const handleValidationChange = (property: NumberProperty, value: unknown) => {
  const baseSchema: Record<string, unknown> = isBooleanSchema(props.schema)
    ? { type: props.integer ? "integer" : "number" }
    : JSON.parse(JSON.stringify(props.schema));

  if (value === undefined) {
    delete baseSchema[property];
  } else {
    baseSchema[property] = value;
  }

  emit("change", {
    ...baseSchema,
    type: props.integer ? "integer" : "number",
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
  () => props.validationNode?.validation.errors?.find((err) => err.path[0] === "minMax")?.message,
);
const redundantMinError = computed(
  () =>
    props.validationNode?.validation.errors?.find((err) => err.path[0] === "redundantMinimum")
      ?.message,
);
const redundantMaxError = computed(
  () =>
    props.validationNode?.validation.errors?.find((err) => err.path[0] === "redundantMaximum")
      ?.message,
);
const enumError = computed(
  () => props.validationNode?.validation.errors?.find((err) => err.path[0] === "enum")?.message,
);
const multipleOfError = computed(
  () =>
    props.validationNode?.validation.errors?.find((err) => err.path[0] === "multipleOf")?.message,
);

const hasConstraint = computed(
  () =>
    minimum.value !== null ||
    maximum.value !== null ||
    exclusiveMinimum.value !== null ||
    exclusiveMaximum.value !== null ||
    multipleOf.value !== null ||
    enumValues.value.length > 0,
);
</script>

<template>
  <div class="jse-stack">
    <p v-if="readOnly && !hasConstraint" class="jse-muted" style="font-style: italic; margin: 0;">
      {{ t.numberNoConstraint }}
    </p>

    <div v-if="minMaxError || redundantMinError || redundantMaxError || enumError" class="jse-error">
      {{ [minMaxError, redundantMinError, redundantMaxError, enumError].filter(Boolean).join(" ") }}
    </div>

    <div v-if="!readOnly || minimum !== null || maximum !== null" class="jse-grid-2">
      <div v-if="!readOnly || minimum !== null" class="jse-field">
        <label :for="minimumId" class="jse-label">{{ t.numberMinimumLabel }}</label>
        <JseNumberInput
          :id="minimumId"
          :model-value="minimum"
          :placeholder="t.numberMinimumPlaceholder"
          :step="integer ? 1 : 'any'"
          :disabled="readOnly"
          :invalid="minimum !== null && (!!minMaxError || !!redundantMinError)"
          @update:model-value="(v) => handleValidationChange('minimum', v ?? undefined)"
        />
      </div>

      <div v-if="!readOnly || maximum !== null" class="jse-field">
        <label :for="maximumId" class="jse-label">{{ t.numberMaximumLabel }}</label>
        <JseNumberInput
          :id="maximumId"
          :model-value="maximum"
          :placeholder="t.numberMaximumPlaceholder"
          :step="integer ? 1 : 'any'"
          :disabled="readOnly"
          :invalid="maximum !== null && (!!minMaxError || !!redundantMaxError)"
          @update:model-value="(v) => handleValidationChange('maximum', v ?? undefined)"
        />
      </div>
    </div>

    <div
      v-if="!readOnly || exclusiveMinimum !== null || exclusiveMaximum !== null"
      class="jse-grid-2"
    >
      <div v-if="!readOnly || exclusiveMinimum !== null" class="jse-field">
        <label :for="exclusiveMinId" class="jse-label">{{ t.numberExclusiveMinimumLabel }}</label>
        <JseNumberInput
          :id="exclusiveMinId"
          :model-value="exclusiveMinimum"
          :placeholder="t.numberExclusiveMinimumPlaceholder"
          :step="integer ? 1 : 'any'"
          :disabled="readOnly"
          @update:model-value="(v) => handleValidationChange('exclusiveMinimum', v ?? undefined)"
        />
      </div>

      <div v-if="!readOnly || exclusiveMaximum !== null" class="jse-field">
        <label :for="exclusiveMaxId" class="jse-label">{{ t.numberExclusiveMaximumLabel }}</label>
        <JseNumberInput
          :id="exclusiveMaxId"
          :model-value="exclusiveMaximum"
          :placeholder="t.numberExclusiveMaximumPlaceholder"
          :step="integer ? 1 : 'any'"
          :disabled="readOnly"
          @update:model-value="(v) => handleValidationChange('exclusiveMaximum', v ?? undefined)"
        />
      </div>
    </div>

    <div v-if="!readOnly || multipleOf !== null" class="jse-field">
      <label :for="multipleOfId" class="jse-label">{{ t.numberMultipleOfLabel }}</label>
      <JseNumberInput
        :id="multipleOfId"
        :model-value="multipleOf"
        :placeholder="t.numberMultipleOfPlaceholder"
        :min="0"
        :step="integer ? 1 : 'any'"
        :disabled="readOnly"
        :invalid="!!multipleOfError"
        @update:model-value="(v) => handleValidationChange('multipleOf', v ?? undefined)"
      />
      <span v-if="multipleOfError" class="jse-error">{{ multipleOfError }}</span>
    </div>

    <div v-if="!readOnly || enumValues.length > 0" class="jse-field jse-section-divider">
      <span class="jse-label">{{ t.numberAllowedValuesEnumLabel }}</span>
      <EnumInputField
        :values="enumValues"
        :value-type="integer ? 'integer' : 'number'"
        :path="path"
        :schema="schema"
        :read-only="readOnly"
        :on-update="handleBatchEnumUpdate"
      />
    </div>
  </div>
</template>
