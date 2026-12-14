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
} from "@jse-editor/core";
import { TypeEditor, TypeSelectField, useEditorRenderers } from "@jse-editor/vue-nuxt";
import { computed, inject, ref, useId } from "vue";
import { PLAYGROUND_LOCALE_KEY, type ShellLocale } from "../shellI18n.ts";

/**
 * Host-owned array typePanel: array-level keywords + item type / nested TypeEditor.
 * Replaces default ArrayEditor when registered with fieldTypeIs("array").
 */
const props = withDefaults(
  defineProps<{
    schema: JSONSchema;
    path: string[];
    readOnly?: boolean;
    validationNode?: ValidationTreeNode;
    depth?: number;
    uiOptions?: Record<string, unknown>;
  }>(),
  { readOnly: false, depth: 0 },
);

const emit = defineEmits<{
  change: [schema: ObjectJSONSchema];
}>();

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const registry = useEditorRenderers();
const minId = useId();
const maxId = useId();

const hint = computed(() =>
  locale.value === "zh"
    ? "自定义 array typePanel（CompactArrayPanel）：编辑 min·maxItems / uniqueItems，并选择 items 类型。"
    : "Custom array typePanel (CompactArrayPanel): edits min·maxItems / uniqueItems and picks the items type.",
);

const showHint = computed(() => props.uiOptions?.showHint !== false);

const minItems = computed(() => withObjectSchema(props.schema, (s) => s.minItems ?? null, null));
const maxItems = computed(() => withObjectSchema(props.schema, (s) => s.maxItems ?? null, null));
const uniqueItems = computed(() =>
  withObjectSchema(props.schema, (s) => Boolean(s.uniqueItems), false),
);

const itemsSchema = computed<JSONSchema>(
  () => getArrayItemsSchema(props.schema) || { type: "string" },
);

const itemType = computed<EditorFieldType>(() =>
  deriveEditorFieldType(itemsSchema.value, registry.value.enableEnumType),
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

const patchCount = (key: "minItems" | "maxItems", raw: string) => {
  const trimmed = raw.trim();
  if (!trimmed) emitArrayPatch({ [key]: undefined });
  else emitArrayPatch({ [key]: Number(trimmed) });
};

const handleItemSchemaChange = (updatedItemSchema: ObjectJSONSchema) => {
  emitArrayPatch({ items: updatedItemSchema });
};

const handleItemTypeChange = (newType: EditorFieldType) => {
  handleItemSchemaChange(convertFieldType(itemsSchema.value, newType));
};
</script>

<template>
  <div
    class="space-y-3 rounded-md border border-sky-300 bg-sky-50/70 p-3 dark:border-sky-800 dark:bg-sky-950/40"
    data-compact-array-panel
  >
    <p v-if="showHint" class="m-0 text-xs text-sky-900 dark:text-sky-100">
      {{ hint }}
    </p>

    <div class="flex flex-wrap items-end gap-3">
      <label class="jse-field" :for="minId">
        <span class="jse-label">minItems</span>
        <input
          :id="minId"
          class="jse-input"
          type="number"
          min="0"
          :disabled="readOnly"
          :value="minItems ?? ''"
          data-array-min-items
          @change="patchCount('minItems', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <label class="jse-field" :for="maxId">
        <span class="jse-label">maxItems</span>
        <input
          :id="maxId"
          class="jse-input"
          type="number"
          min="0"
          :disabled="readOnly"
          :value="maxItems ?? ''"
          data-array-max-items
          @change="patchCount('maxItems', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <button
        v-if="!readOnly"
        type="button"
        class="rounded border px-2 py-1 text-[11px] font-medium"
        :class="
          uniqueItems
            ? 'border-sky-700 bg-sky-700 text-white'
            : 'border-sky-300 bg-white text-sky-900 dark:border-sky-700 dark:bg-slate-900 dark:text-sky-100'
        "
        data-array-unique-toggle
        @click="emitArrayPatch({ uniqueItems: uniqueItems ? undefined : true })"
      >
        uniqueItems {{ uniqueItems ? "= true" : "unset" }}
      </button>
    </div>

    <div class="space-y-2 border-t border-sky-200 pt-3 dark:border-sky-900">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="jse-label">items</span>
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
