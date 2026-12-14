<script setup lang="ts">
import type { JSONSchema } from "@jse-editor/core";
import type { DeleteButtonContext } from "@jse-editor/ui-schema";
import { computed } from "vue";
import { dispatchAtPath, useEditorRenderers } from "../../composables/useEditorRenderers.ts";

const props = withDefaults(
  defineProps<{
    path: string[];
    readOnly?: boolean;
    schema?: JSONSchema;
    onDelete: () => void;
  }>(),
  { readOnly: false },
);

const registry = useEditorRenderers();
const entry = computed(() =>
  dispatchAtPath(registry.value, {
    slot: "deleteButton",
    path: props.path,
    schema: props.schema ?? { type: "object" },
  }),
);

const ctx = computed<DeleteButtonContext>(() => ({
  path: props.path,
  readOnly: props.readOnly,
  uiOptions: entry.value?.defaultOptions,
  onDelete: props.onDelete,
}));
</script>

<template>
  <component
    v-if="entry"
    :is="entry.renderer"
    :path="ctx.path"
    :read-only="ctx.readOnly"
    :ui-options="ctx.uiOptions"
    :on-delete="ctx.onDelete"
  />
</template>
