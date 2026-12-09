<script setup lang="ts">
import type { EditorFieldType, JSONSchema, StringFormatsConfig } from "@jse/core";
import {
  type EditorRendererEntry,
  type EditorThemeClasses,
  type EditorThemePreset,
  mergeThemePresets,
} from "@jse/ui-schema";
import { Maximize2, Minimize2 } from "lucide-vue-next";
import { type Component, computed, onBeforeUnmount, ref, watch } from "vue";
import { provideEditorRenderers } from "../../composables/useEditorRenderers.ts";
import { providePropertyExpandState } from "../../composables/usePropertyExpand.ts";
import { createVueSchemaStore, provideSchemaStore } from "../../composables/useSchemaStore.ts";
import { mergeThemeClass, provideThemeClasses } from "../../composables/useThemeClasses.ts";
import { useTranslation } from "../../composables/useTranslation.ts";
import { createDefaultEditorRenderers } from "../../renderers/defaultRenderers.ts";
import JseButton from "../primitives/JseButton.vue";
import JsonSchemaPreview from "./JsonSchemaPreview.vue";
import SchemaVisualEditor from "./SchemaVisualEditor.vue";

const props = withDefaults(
  defineProps<{
    schema?: JSONSchema;
    readOnly?: boolean;
    showJsonEditor?: boolean;
    showFullscreen?: boolean;
    /** JSON Forms–style renderer entries (appended after defaults + theme). */
    renderers?: EditorRendererEntry<Component>[];
    theme?: EditorThemeClasses;
    themePreset?: EditorThemePreset<Component>;
    enableEnumType?: boolean;
    disabledFieldTypes?: EditorFieldType[];
    hidePropertyMeta?: boolean;
    /**
     * Customize string `format` options.
     * Pass a string to append one format, or an array to replace all built-ins.
     * Built-ins: `BUILTIN_STRING_FORMATS` from `@jse/core`.
     */
    stringFormats?: StringFormatsConfig;
  }>(),
  {
    schema: () => ({ type: "object", properties: {} }),
    readOnly: false,
    showJsonEditor: true,
    showFullscreen: true,
    enableEnumType: true,
    disabledFieldTypes: () => [],
    hidePropertyMeta: undefined,
    stringFormats: undefined,
  },
);

const emit = defineEmits<{
  "update:schema": [schema: JSONSchema];
}>();

const t = useTranslation();
const isFullscreen = ref(false);
const splitRef = ref<HTMLElement | null>(null);
const jsonPanelWidthPercent = ref(40);
const isSplitDragging = ref(false);
const defaultRenderers = createDefaultEditorRenderers();

const splitStyle = computed(() => ({
  "--jse-json-panel-width": `${jsonPanelWidthPercent.value}%`,
}));

const startSplitDrag = (event: PointerEvent) => {
  if (!props.showJsonEditor) return;
  const split = splitRef.value;
  if (!split) return;

  event.preventDefault();
  isSplitDragging.value = true;
  const rect = split.getBoundingClientRect();
  const pointerId = event.pointerId;
  const target = event.currentTarget as HTMLElement | null;
  target?.setPointerCapture?.(pointerId);

  const onMove = (moveEvent: PointerEvent) => {
    const ratio = (moveEvent.clientX - rect.left) / rect.width;
    const jsonPercent = (1 - ratio) * 100;
    jsonPanelWidthPercent.value = Math.min(75, Math.max(20, jsonPercent));
  };

  const onUp = () => {
    isSplitDragging.value = false;
    target?.releasePointerCapture?.(pointerId);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
  };

  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
};

const mergedPreset = computed(() =>
  mergeThemePresets<Component>(
    props.themePreset,
    props.theme ? { classes: props.theme } : undefined,
  ),
);

provideEditorRenderers({
  defaultRenderers: () => defaultRenderers,
  renderers: () => props.renderers,
  themePreset: () => mergedPreset.value,
  enableEnumType: () => props.enableEnumType,
  disabledFieldTypes: () => props.disabledFieldTypes,
  hidePropertyMeta: () => props.hidePropertyMeta,
  stringFormats: () => props.stringFormats,
});

const theme = provideThemeClasses(() => mergedPreset.value.classes);
const tokenStyle = computed(() => mergedPreset.value.tokens ?? {});

const store = createVueSchemaStore(props.schema);
provideSchemaStore(store);
providePropertyExpandState();

let isUpdatingFromStore = false;
let resetFlagTimer: ReturnType<typeof setTimeout> | null = null;

watch(
  () => props.schema,
  (next) => {
    if (isUpdatingFromStore) return;
    if (JSON.stringify(next) !== JSON.stringify(store.schema.value)) {
      store.replaceSchema(next);
    }
  },
  { deep: true },
);

watch(
  () => store.schema.value,
  (next) => {
    isUpdatingFromStore = true;
    emit("update:schema", next);
    if (resetFlagTimer) clearTimeout(resetFlagTimer);
    resetFlagTimer = setTimeout(() => {
      isUpdatingFromStore = false;
    }, 0);
  },
);

onBeforeUnmount(() => {
  if (resetFlagTimer) clearTimeout(resetFlagTimer);
});

const handleJsonPanelChange = (nextSchema: JSONSchema) => {
  store.replaceSchema(nextSchema);
};
</script>

<template>
  <div
    :class="mergeThemeClass(isFullscreen ? 'jse-root jse-fullscreen' : 'jse-root', theme.root)"
    :style="tokenStyle"
    data-jse-root
  >
    <div :class="mergeThemeClass('jse-toolbar', theme.header)">
      <div class="jse-row-gap">
        <span class="jse-title">{{ t.schemaEditorTitle }}</span>
        <span v-if="readOnly" class="jse-badge jse-badge-null">RO</span>
      </div>

      <JseButton
        v-if="showFullscreen"
        type="button"
        variant="ghost"
        size="icon"
        :aria-label="t.schemaEditorToggleFullscreen"
        @click="isFullscreen = !isFullscreen"
      >
        <Minimize2 v-if="isFullscreen" :size="15" aria-hidden="true" />
        <Maximize2 v-else :size="15" aria-hidden="true" />
      </JseButton>
    </div>

    <div
      ref="splitRef"
      class="jse-split"
      :class="{ 'jse-split-single': !showJsonEditor }"
      :style="splitStyle"
    >
      <SchemaVisualEditor :read-only="readOnly" />
      <button
        v-if="showJsonEditor"
        type="button"
        class="jse-split-divider"
        :class="{ 'is-dragging': isSplitDragging }"
        :aria-label="t.schemaEditorResizePanels"
        aria-orientation="vertical"
        data-jse-split-divider
        @pointerdown="startSplitDrag"
      />
      <JsonSchemaPreview
        v-if="showJsonEditor"
        :schema="store.schema.value"
        :read-only="readOnly"
        @update:schema="handleJsonPanelChange"
      />
    </div>
  </div>
</template>
