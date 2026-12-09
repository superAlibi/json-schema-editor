<script setup lang="ts">
import {
  isBooleanSchema,
  type JSONSchema,
  type ObjectJSONSchema,
  resolveStringFormats,
  type Translation,
  type ValidationTreeNode,
  withObjectSchema,
} from "@jse/core";
import { computed, useId } from "vue";
import { useEditorRenderers } from "../../../composables/useEditorRenderers.ts";
import { useTranslation } from "../../../composables/useTranslation.ts";
import JseInput from "../../primitives/JseInput.vue";
import JseNumberInput from "../../primitives/JseNumberInput.vue";
import JseSelect from "../../primitives/JseSelect.vue";

type StringProperty = "minLength" | "maxLength" | "pattern" | "format";

const FORMAT_LABEL_KEYS: Record<string, keyof Translation> = {
  "date-time": "stringFormatDateTime",
  date: "stringFormatDate",
  time: "stringFormatTime",
  email: "stringFormatEmail",
  uri: "stringFormatUri",
  uuid: "stringFormatUuid",
  hostname: "stringFormatHostname",
  ipv4: "stringFormatIpv4",
  ipv6: "stringFormatIpv6",
};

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
const registry = useEditorRenderers();
const minLengthId = useId();
const maxLengthId = useId();
const patternId = useId();
const formatId = useId();

const minLength = computed(() => withObjectSchema(props.schema, (s) => s.minLength ?? null, null));
const maxLength = computed(() => withObjectSchema(props.schema, (s) => s.maxLength ?? null, null));
const pattern = computed(() => withObjectSchema(props.schema, (s) => s.pattern ?? "", ""));
const format = computed(() => withObjectSchema(props.schema, (s) => s.format || "none", "none"));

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

const formatLabel = (value: string): string => {
  const key = FORMAT_LABEL_KEYS[value];
  return key ? String(t.value[key]) : value;
};

const formatOptions = computed(() => {
  const values = resolveStringFormats(registry.value.stringFormats);
  const options = [
    { label: t.value.stringFormatNone, value: "none" },
    ...values.map((value) => ({ label: formatLabel(value), value })),
  ];

  // Keep a currently selected custom format visible even if not in the config.
  const current = format.value;
  if (current !== "none" && !options.some((opt) => opt.value === current)) {
    options.push({ label: formatLabel(current), value: current });
  }

  return options;
});

const hasAnyConstraint = computed(
  () =>
    minLength.value !== null ||
    maxLength.value !== null ||
    pattern.value !== "" ||
    format.value !== "none",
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

    <div v-if="!readOnly || format !== 'none'" class="jse-field" data-jse-string-format>
      <label :for="formatId" class="jse-label">{{ t.stringFormatLabel }}</label>
      <JseSelect
        :id="formatId"
        :model-value="format"
        :options="formatOptions"
        :disabled="readOnly"
        data-jse-string-format-select
        @update:model-value="(v) => handleValidationChange('format', v === 'none' ? undefined : v)"
      />
    </div>

  </div>
</template>
