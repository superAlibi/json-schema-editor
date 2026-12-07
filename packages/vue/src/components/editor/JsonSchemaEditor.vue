<script setup lang="ts">
import type { JSONSchema } from "@jse/core";
import {
  type EditorRegistry,
  type EditorThemeClasses,
  type EditorThemePreset,
  type EditorUiSchema,
  type KeyInputContext,
  mergeThemePresets,
  type OneOfInputContext,
  type TitleInputContext,
} from "@jse/ui-schema";
import { Maximize2, Minimize2 } from "lucide-vue-next";
import { type Component, computed, onBeforeUnmount, ref, type Slot, useSlots, watch } from "vue";
import {
  type EditorComponents,
  provideEditorComponents,
} from "../../composables/useEditorComponents.ts";
import { createVueSchemaStore, provideSchemaStore } from "../../composables/useSchemaStore.ts";
import { mergeThemeClass, provideThemeClasses } from "../../composables/useThemeClasses.ts";
import { useTranslation } from "../../composables/useTranslation.ts";
import JseButton from "../primitives/JseButton.vue";
import JsonSchemaSourcePanel from "./JsonSchemaSourcePanel.vue";
import SchemaVisualEditor from "./SchemaVisualEditor.vue";

const props = withDefaults(
  defineProps<{
    schema?: JSONSchema;
    readOnly?: boolean;
    showJsonEditor?: boolean;
    showFullscreen?: boolean;
    components?: EditorComponents;
    registry?: EditorRegistry<Component>;
    editorUiSchema?: EditorUiSchema<Component>;
    theme?: EditorThemeClasses;
    themePreset?: EditorThemePreset<Component>;
    enableEnumType?: boolean;
  }>(),
  {
    schema: () => ({ type: "object", properties: {} }),
    readOnly: false,
    showJsonEditor: true,
    showFullscreen: true,
    enableEnumType: true,
  },
);

const emit = defineEmits<{
  "update:schema": [schema: JSONSchema];
}>();

defineSlots<{
  "key-input"?: Slot<KeyInputContext>;
  "title-input"?: Slot<TitleInputContext>;
  "oneof-input"?: Slot<OneOfInputContext>;
}>();

const slots = useSlots();
const t = useTranslation();
const isFullscreen = ref(false);

const mergedPreset = computed(() =>
  mergeThemePresets<Component>(
    props.themePreset,
    props.theme ? { classes: props.theme } : undefined,
  ),
);

provideEditorComponents(() => props.components, {
  registry: () => props.registry,
  themeRegistry: () => mergedPreset.value.registry,
  editorUiSchema: () => props.editorUiSchema,
  enableEnumType: () => props.enableEnumType,
  keyInputSlot: () => slots["key-input"],
  titleInputSlot: () => slots["title-input"],
  oneOfInputSlot: () => slots["oneof-input"],
});

const theme = provideThemeClasses(() => mergedPreset.value.classes);
const tokenStyle = computed(() => mergedPreset.value.tokens ?? {});

const store = createVueSchemaStore(props.schema);
provideSchemaStore(store);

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
      class="jse-split"
      :class="{ 'jse-split-single': !showJsonEditor }"
    >
      <SchemaVisualEditor :read-only="readOnly" />
      <JsonSchemaSourcePanel
        v-if="showJsonEditor"
        :schema="store.schema.value"
        :read-only="readOnly"
        @update:schema="handleJsonPanelChange"
      />
    </div>
  </div>
</template>
