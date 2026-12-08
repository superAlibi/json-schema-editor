<script setup lang="ts">
import type { JSONSchema } from "@jse/core";
import type { KeyInputContext } from "@jse/ui-schema";
import { computed } from "vue";
import {
  dispatchAtPath,
  resolvePathUiSchema,
  useEditorRenderers,
} from "../../composables/useEditorRenderers.ts";

const props = defineProps<KeyInputContext & { schema?: JSONSchema }>();
const registry = useEditorRenderers();

const uiNode = computed(() => resolvePathUiSchema(registry.value, props.path));
const entry = computed(() =>
  dispatchAtPath(registry.value, {
    slot: "keyInput",
    path: props.path,
    schema: props.schema ?? { type: "object" },
    mode: props.mode,
    uiNode: uiNode.value,
  }),
);

const effectiveDisabled = computed(() => Boolean(props.disabled || uiNode.value["ui:readonly"]));
const effectivePlaceholder = computed(() => uiNode.value["ui:placeholder"] ?? props.placeholder);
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
    :model-value="modelValue"
    :path="path"
    :mode="mode"
    :existing-keys="existingKeys"
    :disabled="effectiveDisabled"
    :placeholder="effectivePlaceholder"
    :ui-options="effectiveUiOptions"
    :title="title"
    :description="description"
    :on-update="onUpdate"
    :on-update-meta="onUpdateMeta"
    :on-commit="onCommit"
    :on-cancel="onCancel"
  />
</template>
