<script setup lang="ts">
import type { JSONSchema } from "@jse/core";
import { Download } from "lucide-vue-next";
import { ref, watch } from "vue";
import { mergeThemeClass, useThemeClasses } from "../../composables/useThemeClasses.ts";
import { useTranslation } from "../../composables/useTranslation.ts";
import JseButton from "../primitives/JseButton.vue";

const props = withDefaults(
  defineProps<{
    schema: JSONSchema;
    readOnly?: boolean;
  }>(),
  { readOnly: false },
);

const emit = defineEmits<{
  "update:schema": [schema: JSONSchema];
}>();

const t = useTranslation();
const theme = useThemeClasses();

const text = ref(JSON.stringify(props.schema, null, 2));
const parseError = ref<string | null>(null);
let isEditingLocally = false;

watch(
  () => props.schema,
  (next) => {
    if (isEditingLocally) return;
    const serialized = JSON.stringify(next, null, 2);
    if (serialized !== text.value) {
      text.value = serialized;
      parseError.value = null;
    }
  },
  { deep: false },
);

const handleInput = (event: Event) => {
  const val = (event.target as HTMLTextAreaElement).value;
  text.value = val;
  if (props.readOnly) return;

  try {
    const parsed = JSON.parse(val);
    if (typeof parsed !== "object" && typeof parsed !== "boolean") {
      parseError.value = t.value.visualizerInvalidJson;
      return;
    }
    parseError.value = null;
    isEditingLocally = true;
    emit("update:schema", parsed as JSONSchema);
    setTimeout(() => {
      isEditingLocally = false;
    }, 0);
  } catch (err) {
    parseError.value = err instanceof Error ? err.message : t.value.visualizerInvalidJson;
  }
};

const handleDownload = () => {
  const blob = new Blob([text.value], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = t.value.visualizerDownloadFileName;
  a.click();
  URL.revokeObjectURL(url);
};
</script>

<template>
  <div :class="mergeThemeClass('jse-json-panel', theme.panel)">
    <div :class="mergeThemeClass('jse-toolbar', theme.header)">
      <span class="jse-title">{{ t.schemaEditorEditModeJson }}</span>
      <JseButton type="button" variant="ghost" size="sm" @click="handleDownload">
        <Download :size="14" aria-hidden="true" />
        <span>{{ t.visualizerDownloadTitle }}</span>
      </JseButton>
    </div>

    <textarea
      class="jse-json-textarea"
      :value="text"
      :readonly="readOnly"
      spellcheck="false"
      data-jse-json-textarea
      @input="handleInput"
    />

    <div v-if="parseError" class="jse-json-error" role="alert">
      {{ parseError }}
    </div>
  </div>
</template>
