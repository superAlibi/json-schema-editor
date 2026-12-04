<script setup lang="ts">
import { createSchemaFromJson, type JSONSchema } from "@jse/core";
import { ref } from "vue";
import { useTranslation } from "../../composables/useTranslation.ts";
import JseButton from "../primitives/JseButton.vue";
import JseDialog from "../primitives/JseDialog.vue";

defineProps<{
  visible: boolean;
}>();

const emit = defineEmits<{
  "update:visible": [visible: boolean];
  schemaInferred: [schema: JSONSchema];
}>();

const t = useTranslation();
const jsonInput = ref("");
const error = ref<string | null>(null);

const handleClose = () => {
  error.value = null;
  emit("update:visible", false);
};

const handleGenerate = () => {
  try {
    const parsed = JSON.parse(jsonInput.value);
    const inferred = createSchemaFromJson(parsed);
    error.value = null;
    emit("schemaInferred", inferred);
    emit("update:visible", false);
  } catch (err) {
    error.value = err instanceof Error ? err.message : t.value.inferrerErrorInvalidJson;
  }
};
</script>

<template>
  <JseDialog
    :visible="visible"
    :title="t.inferrerTitle"
    :description="t.inferrerDescription"
    @update:visible="emit('update:visible', $event)"
  >
    <div class="jse-stack">
      <textarea
        v-model="jsonInput"
        class="jse-input"
        rows="10"
        style="height: auto; font-family: var(--jse-font-mono); padding: 0.625rem;"
        placeholder='{"name": "Ada", "age": 30, "roles": ["admin"]}'
      />
      <p v-if="error" class="jse-error" style="margin: 0;">{{ error }}</p>

      <div class="jse-dialog-footer">
        <JseButton type="button" variant="secondary" @click="handleClose">
          {{ t.inferrerCancel }}
        </JseButton>
        <JseButton
          type="button"
          variant="primary"
          :disabled="!jsonInput.trim()"
          @click="handleGenerate"
        >
          {{ t.inferrerGenerate }}
        </JseButton>
      </div>
    </div>
  </JseDialog>
</template>
