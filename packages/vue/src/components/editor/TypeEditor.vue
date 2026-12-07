<script setup lang="ts">
import {
  deriveEditorFieldType,
  type JSONSchema,
  type ObjectJSONSchema,
  type ValidationTreeNode,
} from "@jse/core";
import { computed } from "vue";
import { useEditorComponents } from "../../composables/useEditorComponents.ts";
import ArrayEditor from "./types/ArrayEditor.vue";
import BooleanEditor from "./types/BooleanEditor.vue";
import NumberEditor from "./types/NumberEditor.vue";
import ObjectEditor from "./types/ObjectEditor.vue";
import OneOfEditor from "./types/OneOfEditor.vue";
import StringEditor from "./types/StringEditor.vue";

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

const registry = useEditorComponents();

const resolvedType = computed(() =>
  deriveEditorFieldType(props.schema, registry.value.enableOneOfType),
);

const customFieldComponent = computed(() => registry.value.fields[resolvedType.value]);
</script>

<template>
  <component
    v-if="customFieldComponent"
    :is="customFieldComponent"
    :read-only="readOnly"
    :schema="schema"
    :path="path"
    :validation-node="validationNode"
    :depth="depth"
    @change="emit('change', $event)"
  />
  <OneOfEditor
    v-else-if="resolvedType === 'oneOf'"
    :read-only="readOnly"
    :schema="schema"
    :path="path"
    :validation-node="validationNode"
    :depth="depth"
    @change="emit('change', $event)"
  />
  <StringEditor
    v-else-if="resolvedType === 'string'"
    :read-only="readOnly"
    :schema="schema"
    :path="path"
    :validation-node="validationNode"
    :depth="depth"
    @change="emit('change', $event)"
  />
  <NumberEditor
    v-else-if="resolvedType === 'number' || resolvedType === 'integer'"
    :read-only="readOnly"
    :schema="schema"
    :path="path"
    :validation-node="validationNode"
    :depth="depth"
    :integer="resolvedType === 'integer'"
    @change="emit('change', $event)"
  />
  <BooleanEditor
    v-else-if="resolvedType === 'boolean'"
    :read-only="readOnly"
    :schema="schema"
    :path="path"
    :validation-node="validationNode"
    :depth="depth"
    @change="emit('change', $event)"
  />
  <ObjectEditor
    v-else-if="resolvedType === 'object'"
    :read-only="readOnly"
    :schema="schema"
    :path="path"
    :validation-node="validationNode"
    :depth="depth"
  />
  <ArrayEditor
    v-else-if="resolvedType === 'array'"
    :read-only="readOnly"
    :schema="schema"
    :path="path"
    :validation-node="validationNode"
    :depth="depth"
    @change="emit('change', $event)"
  />
  <div v-else class="jse-muted" style="font-style: italic;">null</div>
</template>
