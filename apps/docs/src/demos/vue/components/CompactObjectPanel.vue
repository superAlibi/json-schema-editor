<script setup lang="ts">
import {
  getSchemaProperties,
  isBooleanSchema,
  type JSONSchema,
  type ObjectJSONSchema,
  type ValidationTreeNode,
  withObjectSchema,
} from "@jse-editor/core";
import { AddFieldButton, SchemaPropertyEditor } from "@jse-editor/vue-nuxt";
import { computed, inject, ref, useId } from "vue";
import { PLAYGROUND_LOCALE_KEY, type ShellLocale } from "../shellI18n.ts";

/**
 * Host-owned object typePanel: object-level keywords + nested property rows.
 * Replaces default ObjectEditor when registered with fieldTypeIs("object").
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
const minId = useId();
const maxId = useId();

const hint = computed(() =>
  locale.value === "zh"
    ? "自定义 object typePanel（CompactObjectPanel）：编辑 additionalProperties / min·maxProperties，并继续嵌套属性行。"
    : "Custom object typePanel (CompactObjectPanel): edits additionalProperties / min·maxProperties and still nests property rows.",
);

const properties = computed(() => getSchemaProperties(props.schema));
const minProperties = computed(() =>
  withObjectSchema(props.schema, (s) => s.minProperties ?? null, null),
);
const maxProperties = computed(() =>
  withObjectSchema(props.schema, (s) => s.maxProperties ?? null, null),
);
const additionalForbidden = computed(() =>
  withObjectSchema(props.schema, (s) => s.additionalProperties === false, false),
);
const showHint = computed(() => props.uiOptions?.showHint !== false);

const asObject = (): ObjectJSONSchema | null => {
  if (isBooleanSchema(props.schema)) return null;
  return { ...(props.schema as ObjectJSONSchema) };
};

const patchCount = (key: "minProperties" | "maxProperties", raw: string) => {
  const next = asObject();
  if (!next) return;
  const trimmed = raw.trim();
  if (!trimmed) delete next[key];
  else next[key] = Number(trimmed);
  emit("change", next);
};

const toggleAdditional = () => {
  const next = asObject();
  if (!next) return;
  if (next.additionalProperties !== false) next.additionalProperties = false;
  else delete next.additionalProperties;
  emit("change", next);
};
</script>

<template>
  <div
    class="space-y-3 rounded-md border border-amber-300 bg-amber-50/70 p-3 dark:border-amber-800 dark:bg-amber-950/40"
    data-compact-object-panel
  >
    <p v-if="showHint" class="m-0 text-xs text-amber-900 dark:text-amber-100">
      {{ hint }}
    </p>

    <div class="flex flex-wrap items-end gap-3">
      <label class="jse-field" :for="minId">
        <span class="jse-label">minProperties</span>
        <input
          :id="minId"
          class="jse-input"
          type="number"
          min="0"
          :disabled="readOnly"
          :value="minProperties ?? ''"
          data-object-min-properties
          @change="patchCount('minProperties', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <label class="jse-field" :for="maxId">
        <span class="jse-label">maxProperties</span>
        <input
          :id="maxId"
          class="jse-input"
          type="number"
          min="0"
          :disabled="readOnly"
          :value="maxProperties ?? ''"
          data-object-max-properties
          @change="patchCount('maxProperties', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <button
        v-if="!readOnly"
        type="button"
        class="rounded border px-2 py-1 text-[11px] font-medium"
        :class="
          additionalForbidden
            ? 'border-amber-700 bg-amber-700 text-white'
            : 'border-amber-300 bg-white text-amber-900 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-100'
        "
        data-object-additional-toggle
        @click="toggleAdditional"
      >
        additionalProperties {{ additionalForbidden ? "= false" : "unset" }}
      </button>
    </div>

    <div v-if="properties.length > 0" class="space-y-2">
      <SchemaPropertyEditor
        v-for="property in properties"
        :key="property.name"
        :read-only="readOnly"
        :path="path"
        :name="property.name"
        :schema="property.schema"
        :required="property.required"
        :validation-node="validationNode?.children[property.name]"
        :depth="depth"
      />
    </div>
    <p v-else class="m-0 text-xs italic text-amber-800/80 dark:text-amber-200/80">
      {{ locale === "zh" ? "暂无嵌套属性" : "No nested properties yet" }}
    </p>

    <AddFieldButton v-if="!readOnly" :path="path" variant="secondary" />
  </div>
</template>
