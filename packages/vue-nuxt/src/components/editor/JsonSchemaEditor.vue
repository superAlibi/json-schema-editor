<script setup lang="ts">
import type {
  EditorFieldType,
  JSONSchema,
  LocaleCode,
  MessageOverrides,
  StringFormatsConfig,
} from "@jse-editor/core";
import type {
  EditorRendererEntry,
  EditorThemeClasses,
  EditorThemePreset,
} from "@jse-editor/ui-schema";
import {
  AddFieldButtonKey,
  JsonSchemaEditor as JsonSchemaEditorShell,
  type VisualToolbarActionHandlers,
  type VisualToolbarSlotProps,
} from "@jse-editor/vue";
import { type Component, computed, provide } from "vue";
import { createDefaultEditorRenderers } from "../../renderers/defaultRenderers.ts";
import AddFieldButton from "./AddFieldButton.vue";

const props = withDefaults(
  defineProps<{
    schema?: JSONSchema;
    rootType?: EditorFieldType;
    title?: string;
    description?: string;
    readOnly?: boolean;
    showJsonEditor?: boolean;
    showFullscreen?: boolean;
    toolbarActions?: VisualToolbarActionHandlers;
    /** Extra renderer entries (appended after Nuxt defaults + theme). */
    renderers?: EditorRendererEntry<Component>[];
    theme?: EditorThemeClasses;
    themePreset?: EditorThemePreset<Component>;
    enableEnumType?: boolean;
    disabledFieldTypes?: EditorFieldType[];
    hidePropertyMeta?: boolean;
    stringFormats?: StringFormatsConfig;
    locale?: LocaleCode;
    messages?: MessageOverrides;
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
    enableEnumType: true,
    disabledFieldTypes: () => [],
    hidePropertyMeta: undefined,
    stringFormats: undefined,
    locale: undefined,
    messages: undefined,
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

provide(AddFieldButtonKey, AddFieldButton);

const defaultRenderers = createDefaultEditorRenderers();

const shellProps = computed(() => ({
  schema: props.schema,
  rootType: props.rootType,
  title: props.title,
  description: props.description,
  readOnly: props.readOnly,
  showJsonEditor: props.showJsonEditor,
  showFullscreen: props.showFullscreen,
  toolbarActions: props.toolbarActions,
  renderers: props.renderers,
  theme: props.theme,
  themePreset: props.themePreset,
  enableEnumType: props.enableEnumType,
  disabledFieldTypes: props.disabledFieldTypes,
  hidePropertyMeta: props.hidePropertyMeta,
  stringFormats: props.stringFormats,
  locale: props.locale,
  messages: props.messages,
  defaultRenderers,
  rootClass: "jse-nuxtui",
}));
</script>

<template>
  <JsonSchemaEditorShell
    v-bind="shellProps"
    @update:schema="emit('update:schema', $event)"
    @update:root-type="emit('update:rootType', $event)"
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
  </JsonSchemaEditorShell>
</template>
