<script setup lang="ts">
import type { JSONSchema } from "@jse/core";
import { Download } from "lucide-vue-next";
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useTranslation } from "../../composables/useTranslation.ts";
import JseButton from "../primitives/JseButton.vue";
import {
  createJsonSourceExtensions,
  createJsonSourceState,
  EditorView,
} from "./jsonSourceEditor.ts";

defineOptions({ name: "JsonSchemaPreview" });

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

const hostRef = ref<HTMLElement | null>(null);
const text = ref(JSON.stringify(props.schema, null, 2));
const parseError = ref<string | null>(null);
let isEditingLocally = false;
let applyingExternal = false;
let view: EditorView | null = null;

const applySourceText = (val: string) => {
  if (applyingExternal) {
    text.value = val;
    return;
  }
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

const setEditorDoc = (serialized: string) => {
  if (!view) return;
  applyingExternal = true;
  view.dispatch({
    changes: {
      from: 0,
      to: view.state.doc.length,
      insert: serialized,
    },
  });
  applyingExternal = false;
};

const mountEditor = () => {
  if (!hostRef.value) return;
  view?.destroy();
  hostRef.value.replaceChildren();
  const extensions = createJsonSourceExtensions({
    readOnly: props.readOnly,
    onDocChange: applySourceText,
  });
  view = new EditorView({
    state: createJsonSourceState(text.value, extensions),
    parent: hostRef.value,
  });
};

onMounted(mountEditor);

onBeforeUnmount(() => {
  view?.destroy();
  view = null;
});

watch(
  () => props.schema,
  (next) => {
    if (isEditingLocally) return;
    const serialized = JSON.stringify(next, null, 2);
    if (serialized === text.value) return;
    text.value = serialized;
    parseError.value = null;
    setEditorDoc(serialized);
  },
  { deep: false },
);

watch(
  () => props.readOnly,
  () => {
    // Recreate so editable/readOnly extensions pick up the new flag.
    mountEditor();
  },
);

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
  <!-- Fixed black body + CodeMirror: highlight + line numbers. -->
  <div class="jse-json-panel">
    <div class="jse-toolbar">
      <span class="jse-title">{{ t.schemaEditorEditModeJson }}</span>
      <JseButton type="button" variant="ghost" size="sm" @click="handleDownload">
        <Download :size="14" aria-hidden="true" />
        <span>{{ t.visualizerDownloadTitle }}</span>
      </JseButton>
    </div>

    <div
      ref="hostRef"
      class="jse-json-editor-host"
      data-jse-json-textarea
    />

    <div v-if="parseError" class="jse-json-error" role="alert">
      {{ parseError }}
    </div>
  </div>
</template>
