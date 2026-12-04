<script setup lang="ts">
import {
  type JSONSchema,
  type ObjectJSONSchema,
  type ValidationTreeNode,
  withObjectSchema,
} from "@jse/core";
import { computed, useId } from "vue";
import { useTranslation } from "../../../composables/useTranslation.ts";
import JseSwitch from "../../primitives/JseSwitch.vue";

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
const allowTrueId = useId();
const allowFalseId = useId();

const enumValues = computed(() =>
  withObjectSchema(
    props.schema,
    (s) => (Array.isArray(s.enum) ? (s.enum as boolean[]) : null),
    null,
  ),
);

const hasRestrictions = computed(() => Array.isArray(enumValues.value));
const allowsTrue = computed(
  () => !hasRestrictions.value || Boolean(enumValues.value?.includes(true)),
);
const allowsFalse = computed(
  () => !hasRestrictions.value || Boolean(enumValues.value?.includes(false)),
);

const handleAllowedChange = (value: boolean, allowed: boolean) => {
  let newEnum: boolean[] | undefined;

  if (allowed) {
    if (!hasRestrictions.value) return;
    if (enumValues.value?.includes(value)) return;
    newEnum = enumValues.value ? [...enumValues.value, value] : [value];
    if (newEnum.includes(true) && newEnum.includes(false)) {
      newEnum = undefined;
    }
  } else {
    if (hasRestrictions.value && !enumValues.value?.includes(value)) return;
    newEnum = [!value];
  }

  if (newEnum) {
    emit("change", { type: "boolean", enum: newEnum });
  } else {
    emit("change", { type: "boolean" });
  }
};
</script>

<template>
  <div class="jse-stack">
    <p
      v-if="readOnly && !hasRestrictions"
      class="jse-muted"
      style="font-style: italic; margin: 0;"
    >
      {{ t.booleanNoConstraint }}
    </p>
    <div v-if="!readOnly || !allowsTrue || !allowsFalse" class="jse-stack">
      <span class="jse-label">{{ t.booleanAllowedValuesLabel }}</span>
      <div class="jse-row-gap">
        <JseSwitch
          :id="allowTrueId"
          :model-value="allowsTrue"
          :disabled="readOnly"
          @update:model-value="(checked) => handleAllowedChange(true, checked)"
        />
        <label :for="allowTrueId" class="jse-label" style="font-weight: 400; cursor: pointer;">
          {{ t.booleanAllowTrueLabel }}
        </label>
      </div>
      <div class="jse-row-gap">
        <JseSwitch
          :id="allowFalseId"
          :model-value="allowsFalse"
          :disabled="readOnly"
          @update:model-value="(checked) => handleAllowedChange(false, checked)"
        />
        <label :for="allowFalseId" class="jse-label" style="font-weight: 400; cursor: pointer;">
          {{ t.booleanAllowFalseLabel }}
        </label>
      </div>
      <p v-if="!allowsTrue && !allowsFalse" class="jse-error" style="margin: 0;">
        {{ t.booleanNeitherWarning }}
      </p>
    </div>
  </div>
</template>
