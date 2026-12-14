<script setup lang="ts">
import {
  deriveEditorFieldType,
  type JSONSchema,
  type ObjectJSONSchema,
  type ValidationTreeNode,
} from "@jse-editor/core";
import { computed } from "vue";
import { resolveTypePanelEntry, useEditorRenderers } from "../../composables/useEditorRenderers.ts";

const props = withDefaults(
  defineProps<{
    schema: JSONSchema;
    path: string[];
    readOnly?: boolean;
    validationNode?: ValidationTreeNode;
    depth?: number;
  }>(),
  { readOnly: false, depth: 0 },
);

const emit = defineEmits<{
  change: [schema: ObjectJSONSchema];
}>();

const registry = useEditorRenderers();

const resolvedType = computed(() =>
  deriveEditorFieldType(props.schema, registry.value.enableEnumType),
);

const entry = computed(() =>
  resolveTypePanelEntry(registry.value, {
    path: props.path,
    schema: props.schema,
    fieldType: resolvedType.value,
  }),
);

const combinatorProp = computed(() => {
  const type = resolvedType.value;
  return type === "oneOf" || type === "anyOf" || type === "allOf" ? type : undefined;
});

/**
 * Panels that do not declare a `change` emit (notably ObjectEditor) let native
 * DOM `change` events from nested inputs bubble to this listener. Forward only
 * schema payloads so an ancestor object is not replaced by the event object.
 */
const forwardSchemaChange = (payload: unknown) => {
  if (typeof Event !== "undefined" && payload instanceof Event) return;
  emit("change", payload as ObjectJSONSchema);
};
</script>

<template>
  <!-- No matching / unsupported type → render nothing (no blank placeholder panel). -->
  <component
    v-if="entry"
    :is="entry.renderer"
    :read-only="readOnly"
    :schema="schema"
    :path="path"
    :validation-node="validationNode"
    :depth="depth"
    :integer="resolvedType === 'integer'"
    :combinator="combinatorProp"
    :ui-options="entry.defaultOptions"
    data-jse-type-panel
    :data-jse-renderer="entry.name"
    @change="forwardSchemaChange"
  />
</template>
