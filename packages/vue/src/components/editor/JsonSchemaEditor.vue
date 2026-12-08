<script setup lang="ts">
import type { EditorFieldType, JSONSchema } from "@jse/core";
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
import {
  type Component,
  computed,
  onBeforeUnmount,
  ref,
  type Slot,
  useSlots,
  watch,
} from "vue";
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
    /** Opt-out list of field types to hide. Default: all enabled. */
    disabledFieldTypes?: EditorFieldType[];
    /**
     * Hide built-in title/description UI so a custom key widget can own them via
     * `KeyInputContext.onUpdateMeta`. Defaults to true when `components.keyInput`
     * or `#key-input` is provided.
     */
    hidePropertyMeta?: boolean;
  }>(),
  {
    schema: () => ({ type: "object", properties: {} }),
    readOnly: false,
    showJsonEditor: true,
    showFullscreen: true,
    enableEnumType: true,
    disabledFieldTypes: () => [],
    hidePropertyMeta: undefined,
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
const splitRef = ref<HTMLElement | null>(null);
const jsonPanelWidthPercent = ref(40);
const isSplitDragging = ref(false);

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
    // Keep both panes usable: visual gets left side, JSON gets the remainder.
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

const resolvedHidePropertyMeta = computed(() => {
  if (props.hidePropertyMeta !== undefined) return props.hidePropertyMeta;
  return Boolean(props.components?.keyInput || slots["key-input"]);
});

provideEditorComponents(() => props.components, {
  registry: () => props.registry,
  themeRegistry: () => mergedPreset.value.registry,
  editorUiSchema: () => props.editorUiSchema,
  enableEnumType: () => props.enableEnumType,
  disabledFieldTypes: () => props.disabledFieldTypes,
  hidePropertyMeta: () => resolvedHidePropertyMeta.value,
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
      <JsonSchemaSourcePanel
        v-if="showJsonEditor"
        :schema="store.schema.value"
        :read-only="readOnly"
        @update:schema="handleJsonPanelChange"
      />
    </div>
  </div>
</template>
