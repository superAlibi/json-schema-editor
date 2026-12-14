<script setup lang="ts">
import type { JSONSchema } from "@jse-editor/core";
import type { EditorThemePreset } from "@jse-editor/ui-schema";
import {
  createDefaultEditorRenderers,
  createVueSchemaStore,
  provideEditorRenderers,
  providePropertyExpandState,
  provideSchemaStore,
  SchemaVisualEditor,
  usePropertyExpanded,
  usePropertyNode,
  useSchemaAtPath,
} from "@jse-editor/vue-nuxt";
import { type Component, computed, inject, ref, watch } from "vue";
import { initialDataSchema } from "../lib/sampleData.ts";
import { THEME_PRESETS, type ThemeKey } from "../lib/themes.ts";
import { PLAYGROUND_LOCALE_KEY, PLAYGROUND_THEME_KEY, type ShellLocale } from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        blurb:
          "独立示例：页面自管 store + expand provide，旁路用 useSchemaAtPath / usePropertyNode / usePropertyExpanded 查指定路径。",
        pathLabel: "查询路径（dot，如 user 或 address.city）",
        expand: "展开该路径",
        collapse: "收起该路径",
      }
    : {
        blurb:
          "Standalone demo: page-owned store + expand provide; side panel uses useSchemaAtPath / usePropertyNode / usePropertyExpanded.",
        pathLabel: "Query path (dot, e.g. user or address.city)",
        expand: "Expand path",
        collapse: "Collapse path",
      },
);

const dataSchema = ref<JSONSchema>(structuredClone(initialDataSchema));
const activeThemePreset = computed(
  () => THEME_PRESETS[themeKey.value] as EditorThemePreset<Component>,
);

const store = createVueSchemaStore(dataSchema.value, (next) => {
  dataSchema.value = next;
});
provideSchemaStore(store);
providePropertyExpandState();
provideEditorRenderers({
  defaultRenderers: () => createDefaultEditorRenderers(),
  themePreset: () => activeThemePreset.value,
});

watch(
  dataSchema,
  (next) => {
    if (JSON.stringify(next) !== JSON.stringify(store.schema.value)) {
      store.replaceSchema(next);
    }
  },
  { deep: true },
);

const probeInput = ref("userId");
const probePath = computed(() =>
  probeInput.value
    .split(".")
    .map((s) => s.trim())
    .filter(Boolean),
);

const schemaAt = useSchemaAtPath(probePath);
const node = usePropertyNode(probePath);
const { expanded, toggle } = usePropertyExpanded(probePath);

const probeJson = computed(() =>
  JSON.stringify(
    {
      path: probePath.value,
      name: node.value.name,
      fieldType: node.value.fieldType,
      required: node.value.required,
      expanded: expanded.value,
      schema: schemaAt.value,
    },
    null,
    2,
  ),
);
</script>

<template>
  <section class="space-y-4">
    <p class="text-xs text-slate-500 dark:text-slate-400">
      {{ copy.blurb }}
    </p>

    <div class="grid gap-4 lg:grid-cols-[1fr_18rem]">
      <SchemaVisualEditor />

      <aside
        class="space-y-2 rounded-md border border-slate-200 p-3 text-xs dark:border-slate-700"
        data-path-probe
      >
        <div class="font-medium text-slate-700 dark:text-slate-200">
          {{ copy.pathLabel }}
        </div>
        <input
          v-model="probeInput"
          class="jse-input w-full text-xs"
          data-path-probe-input
        />
        <pre
          class="max-h-72 overflow-auto rounded bg-slate-100 p-2 dark:bg-slate-900"
          data-path-probe-schema
        >{{ probeJson }}</pre>
        <button
          type="button"
          class="jse-btn jse-btn-secondary jse-btn-sm"
          data-path-probe-toggle
          @click="toggle()"
        >
          {{ expanded ? copy.collapse : copy.expand }}
        </button>
      </aside>
    </div>
  </section>
</template>
