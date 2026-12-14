<script setup lang="ts">
import type { JSONSchema } from "@jse-editor/core";
import type { RequiredToggleContext } from "@jse-editor/ui-schema";
import { computed } from "vue";
import { dispatchAtPath, useEditorRenderers } from "../../composables/useEditorRenderers.ts";

const props = withDefaults(
  defineProps<{
    required: boolean;
    path: string[];
    readOnly?: boolean;
    schema?: JSONSchema;
    onToggle: () => void;
  }>(),
  { readOnly: false },
);

const registry = useEditorRenderers();
const entry = computed(() =>
  dispatchAtPath(registry.value, {
    slot: "requiredToggle",
    path: props.path,
    schema: props.schema ?? { type: "object" },
  }),
);

const ctx = computed<RequiredToggleContext>(() => ({
  required: props.required,
  path: props.path,
  readOnly: props.readOnly,
  uiOptions: entry.value?.defaultOptions,
  onToggle: props.onToggle,
}));
</script>

<template>
  <component
    v-if="entry"
    :is="entry.renderer"
    :required="ctx.required"
    :path="ctx.path"
    :read-only="ctx.readOnly"
    :ui-options="ctx.uiOptions"
    :on-toggle="ctx.onToggle"
  />
</template>
