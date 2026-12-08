<script setup lang="ts">
import type { OneOfInputContext } from "@jse/ui-schema";
import { computed } from "vue";
import { dispatchAtPath, useEditorRenderers } from "../../composables/useEditorRenderers.ts";

const props = defineProps<OneOfInputContext>();
const registry = useEditorRenderers();

const entry = computed(() =>
  dispatchAtPath(registry.value, {
    slot: "oneOfInput",
    path: props.path,
    schema: props.schema,
  }),
);

const effectiveUiOptions = computed(() =>
  entry.value?.defaultOptions || props.uiOptions
    ? { ...(entry.value?.defaultOptions ?? {}), ...(props.uiOptions ?? {}) }
    : undefined,
);
</script>

<template>
  <component
    v-if="entry"
    :is="entry.renderer"
    :options="options"
    :value-type="valueType"
    :path="path"
    :schema="schema"
    :read-only="readOnly"
    :ui-options="effectiveUiOptions"
    :on-update="onUpdate"
  />
</template>
