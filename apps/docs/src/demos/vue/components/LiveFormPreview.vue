<script setup lang="ts">
import { isObjectSchema, type JSONSchema, type ObjectJSONSchema, validateJson } from "@jse-editor/core";
import { computed, inject, ref, watch } from "vue";
import {
  PLAYGROUND_LOCALE_KEY,
  type ShellLocale,
} from "../shellI18n.ts";

const props = defineProps<{
  schema: JSONSchema;
}>();

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const labels = computed(() =>
  locale.value === "zh"
    ? {
        previewTitle: "实时表单预览（Props / JSON Schema 驱动）",
        previewFields: "个字段",
        previewEmpty: "在本页 sample schema 中添加顶层属性后，可在此预览交互表单。",
      }
    : {
        previewTitle: "Live Form Preview (Props/JSON Schema Driven)",
        previewFields: "fields",
        previewEmpty: "Add top-level properties to this page's sample schema to preview an interactive form.",
      },
);

const formData = ref<Record<string, unknown>>({});

const rootProperties = computed<
  Array<{ name: string; schema: ObjectJSONSchema; required: boolean }>
>(() => {
  if (!isObjectSchema(props.schema) || !props.schema.properties) return [];
  const requiredSet = new Set(props.schema.required ?? []);
  return Object.entries(props.schema.properties)
    .filter(([, child]) => isObjectSchema(child))
    .map(([name, child]) => ({
      name,
      schema: child as ObjectJSONSchema,
      required: requiredSet.has(name),
    }));
});

watch(
  rootProperties,
  (entries) => {
    const next: Record<string, unknown> = { ...formData.value };
    for (const entry of entries) {
      if (next[entry.name] === undefined && entry.schema.default !== undefined) {
        next[entry.name] = entry.schema.default;
      }
    }
    formData.value = next;
  },
  { immediate: true },
);

const setFieldValue = (name: string, value: unknown) => {
  const next = { ...formData.value };
  if (value === undefined || value === "") {
    delete next[name];
  } else {
    next[name] = value;
  }
  formData.value = next;
};

const parseJsonField = (name: string, raw: string) => {
  if (!raw.trim()) {
    setFieldValue(name, undefined);
    return;
  }
  try {
    setFieldValue(name, JSON.parse(raw));
  } catch {
    setFieldValue(name, raw);
  }
};

const serializedJson = computed(() => JSON.stringify(formData.value, null, 2));
const validation = computed(() => validateJson(serializedJson.value, props.schema));
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-2">
    <div class="jse-root">
      <div class="jse-toolbar">
        <span class="jse-title">{{ labels.previewTitle }}</span>
        <span class="jse-badge jse-badge-object">{{ rootProperties.length }} {{ labels.previewFields }}</span>
      </div>

      <div class="jse-visual-body jse-stack">
        <p v-if="rootProperties.length === 0" class="jse-muted">
          {{ labels.previewEmpty }}
        </p>

        <div v-for="field in rootProperties" :key="field.name" class="jse-field">
          <label class="jse-label">
            {{ field.schema.title ?? field.name }}
            <span v-if="field.required" style="color: var(--jse-danger);">*</span>
            <span class="jse-muted ml-1">({{ field.schema.type ?? "oneOf" }})</span>
          </label>

          <select
            v-if="Array.isArray(field.schema.oneOf) && field.schema.oneOf.length > 0"
            class="jse-select"
            :value="formData[field.name] !== undefined ? String(formData[field.name]) : ''"
            @change="
              (e) => {
                const raw = (e.target as HTMLSelectElement).value;
                const matched = field.schema.oneOf?.find((branch) => {
                  if (typeof branch !== 'object' || branch === null || !('const' in branch)) return false;
                  return String((branch as { const: unknown }).const) === raw;
                });
                const value =
                  matched && typeof matched === 'object' && matched !== null && 'const' in matched
                    ? (matched as { const: unknown }).const
                    : raw;
                setFieldValue(field.name, raw === '' ? undefined : value);
              }
            "
          >
            <option value="">(select value)</option>
            <option
              v-for="(branch, idx) in field.schema.oneOf"
              :key="idx"
              :value="typeof branch === 'object' && branch !== null && 'const' in branch ? String((branch as any).const) : String(branch)"
            >
              {{
                typeof branch === 'object' && branch !== null && (branch as any).title
                  ? String((branch as any).title)
                  : typeof branch === 'object' && branch !== null && 'const' in branch
                    ? String((branch as any).const)
                    : String(branch)
              }}
            </option>
          </select>

          <label v-else-if="field.schema.type === 'boolean'" class="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              :checked="Boolean(formData[field.name])"
              @change="setFieldValue(field.name, ($event.target as HTMLInputElement).checked)"
            />
            <span>{{ field.schema.description ?? field.name }}</span>
          </label>

          <input
            v-else-if="field.schema.type === 'number' || field.schema.type === 'integer'"
            type="number"
            class="jse-input"
            :step="field.schema.type === 'integer' ? 1 : 'any'"
            :value="formData[field.name] ?? ''"
            :placeholder="field.schema.description ?? `Enter ${field.name}`"
            @input="
              (e) => {
                const raw = (e.target as HTMLInputElement).value;
                setFieldValue(field.name, raw === '' ? undefined : Number(raw));
              }
            "
          />

          <textarea
            v-else-if="field.schema.type === 'object' || field.schema.type === 'array'"
            rows="3"
            class="jse-input font-mono text-xs"
            style="height: auto; padding: 0.5rem;"
            :placeholder="field.schema.type === 'array' ? '[&quot;item1&quot;]' : '{&quot;key&quot;: &quot;value&quot;}'"
            :value="
              formData[field.name] !== undefined
                ? typeof formData[field.name] === 'string'
                  ? (formData[field.name] as string)
                  : JSON.stringify(formData[field.name])
                : ''
            "
            @input="parseJsonField(field.name, ($event.target as HTMLTextAreaElement).value)"
          />

          <input
            v-else
            type="text"
            class="jse-input"
            :value="formData[field.name] !== undefined ? String(formData[field.name]) : ''"
            :placeholder="field.schema.description ?? `Enter ${field.name}`"
            @input="setFieldValue(field.name, ($event.target as HTMLInputElement).value)"
          />

          <span v-if="field.schema.description" class="jse-muted">
            {{ field.schema.description }}
          </span>
        </div>
      </div>
    </div>

    <div class="jse-root">
      <div class="jse-toolbar">
        <span class="jse-title">Live Output &amp; @jse-editor/core Validation</span>
        <span
          class="jse-badge"
          :class="validation.valid ? 'jse-badge-string' : 'jse-badge-oneof'"
        >
          {{ validation.valid ? "Valid JSON" : `${validation.errors?.length ?? 0} error(s)` }}
        </span>
      </div>

      <div class="jse-visual-body jse-stack">
        <pre class="rounded-md bg-slate-900 p-3 text-xs text-slate-100 overflow-x-auto font-mono">{{ serializedJson }}</pre>

        <div v-if="!validation.valid" class="jse-error">
          <div v-for="(err, idx) in validation.errors ?? []" :key="idx">
            <code>{{ err.path }}</code>: {{ err.message }}
          </div>
        </div>
        <p v-else class="text-xs font-medium text-emerald-600 dark:text-emerald-400">
          Form payload passes Ajv validation against the live JSON Schema (zero Storybook/React runtime required).
        </p>
      </div>
    </div>
  </div>
</template>
