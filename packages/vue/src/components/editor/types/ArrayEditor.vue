<script setup lang="ts">
import {
  convertFieldType,
  deriveEditorFieldType,
  type EditorFieldType,
  getArrayItemsSchema,
  isBooleanSchema,
  type JSONSchema,
  type ObjectJSONSchema,
  type ValidationTreeNode,
  withObjectSchema,
} from "@jse/core";
import { computed, useId } from "vue";
import { useEditorComponents } from "../../../composables/useEditorComponents.ts";
import { useTranslation } from "../../../composables/useTranslation.ts";
import TypeSelectField from "../../fallbacks/TypeSelectField.vue";
import JseNumberInput from "../../primitives/JseNumberInput.vue";
import JseSwitch from "../../primitives/JseSwitch.vue";
import TypeEditor from "../TypeEditor.vue";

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

const t = useTranslation();
const registry = useEditorComponents();

const minItemsId = useId();
const maxItemsId = useId();
const uniqueItemsId = useId();

// Derive directly from props.schema (fixes upstream stale local ref bug)
const minItems = computed(() => withObjectSchema(props.schema, (s) => s.minItems ?? null, null));
const maxItems = computed(() => withObjectSchema(props.schema, (s) => s.maxItems ?? null, null));
const uniqueItems = computed(() =>
  withObjectSchema(props.schema, (s) => Boolean(s.uniqueItems), false),
);

const itemsSchema = computed<JSONSchema>(
  () => getArrayItemsSchema(props.schema) || { type: "string" },
);

const itemType = computed<EditorFieldType>(() =>
  deriveEditorFieldType(itemsSchema.value, registry.value.enableOneOfType),
);

const emitArrayPatch = (patch: Partial<ObjectJSONSchema>) => {
  const base: Record<string, unknown> = isBooleanSchema(props.schema)
    ? {}
    : JSON.parse(JSON.stringify(props.schema));

  const next: Record<string, unknown> = {
    ...base,
    type: "array",
    items: base.items ?? itemsSchema.value,
    ...patch,
  };

  for (const key of Object.keys(next)) {
    if (next[key] === undefined) delete next[key];
  }

  emit("change", next as ObjectJSONSchema);
};

const handleItemSchemaChange = (updatedItemSchema: ObjectJSONSchema) => {
  emitArrayPatch({ items: updatedItemSchema });
};

const handleItemTypeChange = (newType: EditorFieldType) => {
  const nextItem = convertFieldType(itemsSchema.value, newType);
  handleItemSchemaChange(nextItem);
};

const minMaxError = computed(
  () => props.validationNode?.validation.errors?.find((err) => err.path[0] === "minmax")?.message,
);
const minItemsError = computed(
  () => props.validationNode?.validation.errors?.find((err) => err.path[0] === "minItems")?.message,
);
const maxItemsError = computed(
  () => props.validationNode?.validation.errors?.find((err) => err.path[0] === "maxItems")?.message,
);
</script>

<template>
  <div class="jse-stack">
    <div v-if="!readOnly || minItems !== null || maxItems !== null" class="jse-grid-2">
      <div v-if="!readOnly || minItems !== null" class="jse-field">
        <label :for="minItemsId" class="jse-label">{{ t.arrayMinimumLabel }}</label>
        <JseNumberInput
          :id="minItemsId"
          :model-value="minItems"
          :placeholder="t.arrayMinimumPlaceholder"
          :min="0"
          :step="1"
          :disabled="readOnly"
          :invalid="!!minMaxError || !!minItemsError"
          @update:model-value="(v) => emitArrayPatch({ minItems: v ?? undefined })"
        />
      </div>
      <div v-if="!readOnly || maxItems !== null" class="jse-field">
        <label :for="maxItemsId" class="jse-label">{{ t.arrayMaximumLabel }}</label>
        <JseNumberInput
          :id="maxItemsId"
          :model-value="maxItems"
          :placeholder="t.arrayMaximumPlaceholder"
          :min="0"
          :step="1"
          :disabled="readOnly"
          :invalid="!!minMaxError || !!maxItemsError"
          @update:model-value="(v) => emitArrayPatch({ maxItems: v ?? undefined })"
        />
      </div>
    </div>

    <div v-if="minMaxError || minItemsError || maxItemsError" class="jse-error">
      {{ [minMaxError, minItemsError, maxItemsError].filter(Boolean).join(" ") }}
    </div>

    <div v-if="!readOnly || uniqueItems" class="jse-row-gap">
      <JseSwitch
        :id="uniqueItemsId"
        :model-value="uniqueItems"
        :disabled="readOnly"
        @update:model-value="(checked) => emitArrayPatch({ uniqueItems: checked || undefined })"
      />
      <label :for="uniqueItemsId" class="jse-label" style="font-weight: 400; cursor: pointer;">
        {{ t.arrayForceUniqueItemsLabel }}
      </label>
    </div>

    <div class="jse-stack jse-section-divider">
      <div class="jse-row-gap" style="justify-content: space-between;">
        <span class="jse-label">{{ t.arrayItemTypeLabel }}</span>
        <TypeSelectField
          :read-only="readOnly"
          :model-value="itemType"
          :path="[...path, 'items']"
          @update:model-value="handleItemTypeChange"
        />
      </div>
      <TypeEditor
        :read-only="readOnly"
        :schema="itemsSchema"
        :path="path"
        :validation-node="validationNode?.children.items"
        :depth="depth + 1"
        @change="handleItemSchemaChange"
      />
    </div>
  </div>
</template>
