<script setup lang="ts">
import type {
  EditorFieldType,
  JSONSchema,
  LocaleCode,
  MessageOverrides,
  StringFormatsConfig,
} from "@jse-editor/core";
import { resolveMessages, resolveRootTypeControl, retainRootIdentity } from "@jse-editor/core";
import {
  type EditorRendererEntry,
  type EditorThemeClasses,
  type EditorThemePreset,
  mergeThemePresets,
} from "@jse-editor/ui-schema";
import { type Component, computed, ref } from "vue";
import { provideEditorRenderers } from "../../composables/useEditorRenderers.ts";
import { providePropertyExpandState } from "../../composables/usePropertyExpand.ts";
import { useRootTypeControl } from "../../composables/useRootTypeControl.ts";
import { createVueSchemaStore, provideSchemaStore } from "../../composables/useSchemaStore.ts";
import { mergeThemeClass, provideThemeClasses } from "../../composables/useThemeClasses.ts";
import { provideTranslation, useTranslation } from "../../composables/useTranslation.ts";
import type {
  VisualToolbarActionHandlers,
  VisualToolbarSlotProps,
} from "../../visualToolbar.ts";
import JsonSchemaPreview from "./JsonSchemaPreview.vue";
import SchemaVisualEditor from "./SchemaVisualEditor.vue";

const props = withDefaults(
  defineProps<{
    schema?: JSONSchema;
    /**
     * Controlled root schema editor type (`EditorFieldType`).
     * When set, the store root is converted to match (see ADR-0006 / ADR-0009).
     * The visual toolbar includes a root type picker; hosts may still bind their own UI.
     */
    rootType?: EditorFieldType;
    /**
     * Initial root `schema.title` seed. Applied once when the store is created;
     * the visual root meta panel remains editable afterward.
     */
    title?: string;
    /**
     * Initial root `schema.description` seed. Applied once when the store is created;
     * the visual root meta panel remains editable afterward.
     */
    description?: string;
    readOnly?: boolean;
    showJsonEditor?: boolean;
    showFullscreen?: boolean;
    /**
     * Optional overrides for visual toolbar actions (添加字段 / 修改分组 / 全屏).
     * See ADR-0010 / `docs/specs/visual-toolbar.md`.
     */
    toolbarActions?: VisualToolbarActionHandlers;
    /**
     * Lowest-rank built-in entries. Theme packs (e.g. `@jse-editor/vue-nuxt`) pass their
     * renderer set here; the framework shell does not ship defaults.
     */
    defaultRenderers?: EditorRendererEntry<Component>[];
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
     * Built-ins: `BUILTIN_STRING_FORMATS` from `@jse-editor/core`.
     */
    stringFormats?: StringFormatsConfig;
    /** Optional locale (`en` / `zh` / registered). See ADR-0004. */
    locale?: LocaleCode;
    /** Partial message overlay on the resolved locale catalog. */
    messages?: MessageOverrides;
    /** Extra root class (theme packs may add e.g. `jse-nuxtui`). */
    rootClass?: string;
  }>(),
  {
    schema: () => ({ type: "object", properties: {} }),
    rootType: undefined,
    title: undefined,
    description: undefined,
    readOnly: false,
    showJsonEditor: true,
    showFullscreen: true,
    toolbarActions: undefined,
    defaultRenderers: () => [],
    enableEnumType: true,
    disabledFieldTypes: () => [],
    hidePropertyMeta: undefined,
    stringFormats: undefined,
    locale: undefined,
    messages: undefined,
    rootClass: undefined,
  },
);

defineSlots<{
  toolbar?: (props: VisualToolbarSlotProps) => unknown;
  "toolbar-start"?: (props: VisualToolbarSlotProps) => unknown;
  "toolbar-actions"?: (props: VisualToolbarSlotProps) => unknown;
  "toolbar-end"?: (props: VisualToolbarSlotProps) => unknown;
}>();

const emit = defineEmits<{
  "update:schema": [schema: JSONSchema];
  "update:rootType": [rootType: EditorFieldType];
}>();

const ancestorTranslation = useTranslation();
const t = provideTranslation(() => {
  if (props.locale === undefined && props.messages === undefined) {
    return ancestorTranslation.value;
  }
  return resolveMessages({ locale: props.locale, messages: props.messages });
});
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
  defaultRenderers: () => props.defaultRenderers,
  renderers: () => props.renderers,
  themePreset: () => mergedPreset.value,
  enableEnumType: () => props.enableEnumType,
  disabledFieldTypes: () => props.disabledFieldTypes,
  hidePropertyMeta: () => props.hidePropertyMeta,
  stringFormats: () => props.stringFormats,
});

const theme = provideThemeClasses(() => mergedPreset.value.classes);
const tokenStyle = computed(() => mergedPreset.value.tokens ?? {});

const initialResolved = resolveRootTypeControl(props.schema, props.rootType, {
  enableEnumType: props.enableEnumType,
  title: props.title,
  description: props.description,
});
const store = createVueSchemaStore(initialResolved.schema);
provideSchemaStore(store);
providePropertyExpandState();

useRootTypeControl({
  store,
  schema: () => props.schema,
  rootType: () => props.rootType,
  enableEnumType: () => props.enableEnumType,
  emit,
});

const handleJsonPanelChange = (nextSchema: JSONSchema) => {
  const resolved = resolveRootTypeControl(nextSchema, props.rootType, {
    enableEnumType: props.enableEnumType,
  });
  store.replaceSchema(retainRootIdentity(resolved.schema, store.schema.value));
};

const rootClasses = computed(() => {
  const base = isFullscreen.value ? "jse-root jse-fullscreen" : "jse-root";
  return mergeThemeClass(
    props.rootClass ? `${base} ${props.rootClass}` : base,
    theme.value.root,
  );
});
</script>

<template>
  <div :class="rootClasses" :style="tokenStyle" data-jse-root>
    <div
      ref="splitRef"
      class="jse-split"
      :class="{ 'jse-split-single': !showJsonEditor }"
      :style="splitStyle"
    >
      <SchemaVisualEditor
        :read-only="readOnly"
        :shell-title="t.schemaEditorTitle"
        :show-fullscreen-toggle="showFullscreen"
        :fullscreen="isFullscreen"
        :toolbar-actions="toolbarActions"
        @toggle-fullscreen="isFullscreen = !isFullscreen"
      >
        <template v-if="$slots.toolbar" #toolbar="slotData">
          <slot name="toolbar" v-bind="slotData" />
        </template>
        <template v-if="$slots['toolbar-start']" #toolbar-start="slotData">
          <slot name="toolbar-start" v-bind="slotData" />
        </template>
        <template v-if="$slots['toolbar-actions']" #toolbar-actions="slotData">
          <slot name="toolbar-actions" v-bind="slotData" />
        </template>
        <template v-if="$slots['toolbar-end']" #toolbar-end="slotData">
          <slot name="toolbar-end" v-bind="slotData" />
        </template>
      </SchemaVisualEditor>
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
