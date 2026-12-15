<script setup lang="ts">
import type {
  EditorFieldType,
  JSONSchema,
  StringFormatsConfig,
} from "@jse-editor/core";
import type {
  EditorRendererEntry,
  EditorThemeClasses,
  EditorThemePreset,
} from "@jse-editor/ui-schema";
import {
  AddFieldButtonKey,
  SchemaVisualEditor as SchemaVisualEditorShell,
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
    renderers?: EditorRendererEntry<Component>[];
    theme?: EditorThemeClasses;
    themePreset?: EditorThemePreset<Component>;
    enableEnumType?: boolean;
    disabledFieldTypes?: EditorFieldType[];
    hidePropertyMeta?: boolean;
    stringFormats?: StringFormatsConfig;
  }>(),
  {
    schema: undefined,
    rootType: undefined,
    title: undefined,
    description: undefined,
    readOnly: false,
    enableEnumType: undefined,
    disabledFieldTypes: undefined,
    hidePropertyMeta: undefined,
    stringFormats: undefined,
  },
);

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
  renderers: props.renderers,
  theme: props.theme,
  themePreset: props.themePreset,
  enableEnumType: props.enableEnumType,
  disabledFieldTypes: props.disabledFieldTypes,
  hidePropertyMeta: props.hidePropertyMeta,
  stringFormats: props.stringFormats,
  defaultRenderers,
}));
</script>

<template>
  <SchemaVisualEditorShell
    v-bind="shellProps"
    @update:schema="emit('update:schema', $event)"
    @update:root-type="emit('update:rootType', $event)"
  />
</template>
