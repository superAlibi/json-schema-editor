<script setup lang="ts">
import type { JSONSchema } from "@jse-editor/core";
import type { KeyInputContext } from "@jse-editor/ui-schema";
import { computed } from "vue";
import { dispatchAtPath, useEditorRenderers } from "../../composables/useEditorRenderers.ts";

const props = defineProps<KeyInputContext & { schema?: JSONSchema }>();
const registry = useEditorRenderers();

const entry = computed(() =>
  dispatchAtPath(registry.value, {
    slot: "keyInput",
    path: props.path,
    schema: props.schema ?? { type: "object" },
    mode: props.mode,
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
    :model-value="modelValue"
    :path="path"
    :mode="mode"
    :existing-keys="existingKeys"
    :disabled="disabled"
    :placeholder="placeholder"
    :ui-options="effectiveUiOptions"
    :title="title"
    :description="description"
    :on-update="onUpdate"
    :on-update-meta="onUpdateMeta"
    :on-commit="onCommit"
    :on-cancel="onCancel"
  />
</template>
