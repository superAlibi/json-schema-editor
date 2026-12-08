<script setup lang="ts">
import {
  deriveEditorFieldType,
  type JSONSchema,
  type ObjectJSONSchema,
  type ValidationTreeNode,
} from "@jse/core";
import { computed } from "vue";
import {
  dispatchAtPath,
  useEditorRenderers,
} from "../../composables/useEditorRenderers.ts";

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
  dispatchAtPath(registry.value, {
    slot: "field",
    path: props.path,
    schema: props.schema,
    fieldType: resolvedType.value,
  }),
);

const combinatorProp = computed(() => {
  const type = resolvedType.value;
  return type === "oneOf" || type === "anyOf" || type === "allOf" ? type : undefined;
});
</script>

<template>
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
    data-jse-field-renderer
    :data-jse-renderer="entry.name"
    @change="emit('change', $event)"
  />
  <div v-else class="jse-muted" style="font-style: italic;">null</div>
</template>
