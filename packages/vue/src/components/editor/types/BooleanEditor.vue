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

const allowedConsts = computed(() =>
  withObjectSchema(
    props.schema,
    (s) => {
      if (Array.isArray(s.oneOf)) {
        return s.oneOf
          .filter((branch) => typeof branch === "object" && branch !== null && "const" in branch)
          .map((branch) => (branch as ObjectJSONSchema).const as boolean);
      }
      // Legacy read-compat for boolean schemas that still carry `enum`.
      if (Array.isArray(s.enum)) return s.enum as boolean[];
      return null;
    },
    null,
  ),
);

const hasRestrictions = computed(() => Array.isArray(allowedConsts.value));
const allowsTrue = computed(
  () => !hasRestrictions.value || Boolean(allowedConsts.value?.includes(true)),
);
const allowsFalse = computed(
  () => !hasRestrictions.value || Boolean(allowedConsts.value?.includes(false)),
);

const handleAllowedChange = (value: boolean, allowed: boolean) => {
  let nextConsts: boolean[] | undefined;

  if (allowed) {
    if (!hasRestrictions.value) return;
    if (allowedConsts.value?.includes(value)) return;
    nextConsts = allowedConsts.value ? [...allowedConsts.value, value] : [value];
    if (nextConsts.includes(true) && nextConsts.includes(false)) {
      nextConsts = undefined;
    }
  } else {
    if (hasRestrictions.value && !allowedConsts.value?.includes(value)) return;
    nextConsts = [!value];
  }

  if (nextConsts) {
    emit("change", {
      type: "boolean",
      oneOf: nextConsts.map((constValue) => ({
        const: constValue,
        title: String(constValue),
      })),
    });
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
