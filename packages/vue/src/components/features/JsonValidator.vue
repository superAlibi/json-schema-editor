<script setup lang="ts">
import {
  type JSONSchema,
  type SchemaValidator,
  type ValidationResult,
  validateJson,
} from "@jse/core";
import { computed, ref } from "vue";
import { useTranslation } from "../../composables/useTranslation.ts";
import JseButton from "../primitives/JseButton.vue";
import JseDialog from "../primitives/JseDialog.vue";

const props = defineProps<{
  visible: boolean;
  schema: JSONSchema;
  validator?: SchemaValidator;
}>();

const emit = defineEmits<{
  "update:visible": [visible: boolean];
}>();

const t = useTranslation();
const jsonInput = ref("");

const result = computed<ValidationResult | null>(() => {
  if (!jsonInput.value.trim()) return null;
  return props.validator
    ? props.validator.validate(jsonInput.value, props.schema)
    : validateJson(jsonInput.value, props.schema);
});
</script>

<template>
  <JseDialog
    :visible="visible"
    :title="t.validatorTitle"
    :description="t.validatorDescription"
    @update:visible="emit('update:visible', $event)"
  >
    <div class="jse-stack">
      <textarea
        v-model="jsonInput"
        class="jse-input"
        rows="10"
        style="height: auto; font-family: var(--jse-font-mono); padding: 0.625rem;"
        placeholder='{"name": "Ada"}'
      />

      <div v-if="result">
        <p
          v-if="result.valid"
          style="color: var(--jse-success); font-size: 0.875rem; font-weight: 500; margin: 0;"
        >
          {{ t.validatorValid }}
        </p>
        <div v-else class="jse-stack">
          <p class="jse-error" style="font-weight: 600; margin: 0;">
            {{ t.validatorErrorSchemaValidation }} ({{ result.errors?.length ?? 0 }})
          </p>
          <ul style="margin: 0; padding-left: 1.25rem; font-size: 0.8125rem; color: var(--jse-danger);">
            <li v-for="(err, idx) in result.errors ?? []" :key="idx">
              <code>{{ err.path }}</code>: {{ err.message }}
              <span v-if="err.line"> (L{{ err.line }})</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="jse-dialog-footer">
        <JseButton type="button" variant="secondary" @click="emit('update:visible', false)">
          {{ t.inferrerCancel }}
        </JseButton>
      </div>
    </div>
  </JseDialog>
</template>
