<script setup lang="ts">
import {
  isBooleanSchema,
  type JSONSchema,
  type ObjectJSONSchema,
  withObjectSchema,
} from "@jse-editor/core";
import { computed, useId } from "vue";

/**
 * Host-owned string typePanel demo: compact min/max length only.
 * Extra UI state (hint text) stays in this component — editor only passes schema context.
 */
const props = withDefaults(
  defineProps<{
    schema: JSONSchema;
    path: string[];
    readOnly?: boolean;
    uiOptions?: Record<string, unknown>;
  }>(),
  { readOnly: false },
);

const emit = defineEmits<{
  change: [schema: ObjectJSONSchema];
}>();

const minId = useId();
const maxId = useId();

const minLength = computed(() => withObjectSchema(props.schema, (s) => s.minLength ?? null, null));
const maxLength = computed(() => withObjectSchema(props.schema, (s) => s.maxLength ?? null, null));
const showHint = computed(() => props.uiOptions?.showHint !== false);

const patch = (key: "minLength" | "maxLength", raw: string) => {
  if (isBooleanSchema(props.schema)) return;
  const next: ObjectJSONSchema = { ...(props.schema as ObjectJSONSchema) };
  const trimmed = raw.trim();
  if (!trimmed) delete next[key];
  else next[key] = Number(trimmed);
  emit("change", next);
};
</script>

<template>
  <div
    class="space-y-3 rounded-md border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-900 dark:bg-emerald-950/40"
    data-compact-string-panel
  >
    <p v-if="showHint" class="m-0 text-xs text-emerald-800 dark:text-emerald-200">
      Custom <code>typePanel</code> for <strong>string</strong> (host-owned; not the default StringEditor).
    </p>
    <div class="grid gap-2 sm:grid-cols-2">
      <label class="jse-field" :for="minId">
        <span class="jse-label">minLength</span>
        <input
          :id="minId"
          class="jse-input"
          type="number"
          :disabled="readOnly"
          :value="minLength ?? ''"
          data-compact-min
          @change="patch('minLength', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <label class="jse-field" :for="maxId">
        <span class="jse-label">maxLength</span>
        <input
          :id="maxId"
          class="jse-input"
          type="number"
          :disabled="readOnly"
          :value="maxLength ?? ''"
          data-compact-max
          @change="patch('maxLength', ($event.target as HTMLInputElement).value)"
        />
      </label>
    </div>
  </div>
</template>
