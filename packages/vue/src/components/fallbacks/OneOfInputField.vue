<script setup lang="ts">
import type { OneOfInputContext } from "@jse/ui-schema";
import { computed } from "vue";
import {
  dispatchAtPath,
  resolvePathUiSchema,
  useEditorRenderers,
} from "../../composables/useEditorRenderers.ts";

const props = defineProps<OneOfInputContext>();
const registry = useEditorRenderers();

const uiNode = computed(() => resolvePathUiSchema(registry.value, props.path));
const entry = computed(() =>
  dispatchAtPath(registry.value, {
    slot: "oneOfInput",
    path: props.path,
    schema: props.schema,
    uiNode: uiNode.value,
  }),
);

const effectiveReadOnly = computed(() => Boolean(props.readOnly || uiNode.value["ui:readonly"]));
const effectiveUiOptions = computed(() =>
  uiNode.value["ui:options"] || props.uiOptions
    ? { ...(uiNode.value["ui:options"] ?? {}), ...(props.uiOptions ?? {}) }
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
    :read-only="effectiveReadOnly"
    :ui-options="effectiveUiOptions"
    :on-update="onUpdate"
  />
</template>
