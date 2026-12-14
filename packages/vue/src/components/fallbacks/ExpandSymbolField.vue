<script setup lang="ts">
import type { JSONSchema } from "@jse-editor/core";
import type { ExpandSymbolContext } from "@jse-editor/ui-schema";
import { computed } from "vue";
import { dispatchAtPath, useEditorRenderers } from "../../composables/useEditorRenderers.ts";

const props = withDefaults(
  defineProps<{
    expanded: boolean;
    canExpand: boolean;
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
    slot: "expandSymbol",
    path: props.path,
    schema: props.schema ?? { type: "object" },
  }),
);

const ctx = computed<ExpandSymbolContext>(() => ({
  expanded: props.expanded,
  canExpand: props.canExpand,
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
    :expanded="ctx.expanded"
    :can-expand="ctx.canExpand"
    :path="ctx.path"
    :read-only="ctx.readOnly"
    :ui-options="ctx.uiOptions"
    :on-toggle="ctx.onToggle"
  />
</template>
