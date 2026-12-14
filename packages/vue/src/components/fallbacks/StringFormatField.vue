<script setup lang="ts">
import type { JSONSchema } from "@jse-editor/core";
import type { StringFormatContext } from "@jse-editor/ui-schema";
import { computed } from "vue";
import { dispatchAtPath, useEditorRenderers } from "../../composables/useEditorRenderers.ts";

const props = withDefaults(
  defineProps<{
    modelValue: string;
    options: Array<{ label: string; value: string }>;
    path: string[];
    schema: JSONSchema;
    readOnly?: boolean;
    onUpdate: (nextFormat: string) => void;
  }>(),
  { readOnly: false },
);

const registry = useEditorRenderers();
const entry = computed(() =>
  dispatchAtPath(registry.value, {
    slot: "stringFormat",
    path: props.path,
    schema: props.schema,
    fieldType: "string",
  }),
);

const ctx = computed<StringFormatContext>(() => ({
  modelValue: props.modelValue,
  options: props.options,
  path: props.path,
  schema: props.schema,
  readOnly: props.readOnly,
  uiOptions: entry.value?.defaultOptions,
  onUpdate: props.onUpdate,
}));
</script>

<template>
  <component
    v-if="entry"
    :is="entry.renderer"
    :model-value="ctx.modelValue"
    :options="ctx.options"
    :path="ctx.path"
    :schema="ctx.schema"
    :read-only="ctx.readOnly"
    :ui-options="ctx.uiOptions"
    :on-update="ctx.onUpdate"
    data-jse-string-format-slot
    :data-jse-renderer="entry.name"
  />
</template>
