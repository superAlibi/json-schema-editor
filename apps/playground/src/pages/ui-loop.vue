<script setup lang="ts">
import { isObjectSchema, type JSONSchema } from "@jse/core";
import {
  createRendererRegistry,
  defineRendererEntry,
  type EditorUiSchema,
  isSlot,
  mergePropsSchemas,
  type PropsSchemaDiagnostic,
  rankWith,
} from "@jse/ui-schema";
import { createVueRuntimePropsExtractor, JsonSchemaEditor, UiSchemaEditor } from "@jse/vue";
import { computed, inject, ref } from "vue";
import DictKeySelect from "../components/DictKeySelect.vue";
import {
  initialDataSchema,
  initialDictKeyPropsSchema,
  initialUiSchema,
} from "../playground/sampleData.ts";
import { THEME_PRESETS, type ThemeKey } from "../playground/themes.ts";
import {
  PLAYGROUND_LOCALE_KEY,
  PLAYGROUND_THEME_KEY,
  type ShellLocale,
} from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        banner:
          "独立示例：左侧编辑 DictKeySelect 的 propsSchema；右侧用它校验 EditorUiSchema。本页自带 demo 数据与注册，不依赖其它路由的状态。",
        stepATitle: "步骤 A：编辑 DictKeySelect.propsSchema",
        extractMerge: "运行时提取并合并",
        extractorDiagnostics: "提取诊断",
        stepBTitle: "步骤 B：配置 EditorUiSchema（由实时 propsSchema 校验）",
        inspectManifest: "查看反编译的纯 JSON 组件清单 & EditorUiSchema",
      }
    : {
        banner:
          "Standalone demo: edit DictKeySelect's propsSchema on the left; validate EditorUiSchema on the right. This page owns its own sample data and registry.",
        stepATitle: "Step A: Edit DictKeySelect.propsSchema",
        extractMerge: "Extract via Vue Runtime Extractor & Merge",
        extractorDiagnostics: "Extractor diagnostics",
        stepBTitle: "Step B: Configure EditorUiSchema (validated by live propsSchema)",
        inspectManifest: "Inspect Decompiled Pure-JSON Component Manifest & EditorUiSchema",
      },
);

const dataSchema = ref<JSONSchema>(structuredClone(initialDataSchema));
const dictKeyPropsSchema = ref(structuredClone(initialDictKeyPropsSchema));
const uiSchema = ref<EditorUiSchema>(structuredClone(initialUiSchema));
const registryVersion = ref(0);
const lastExtractionDiagnostics = ref<PropsSchemaDiagnostic[]>([]);

const handleDictKeyPropsSchemaUpdate = (next: JSONSchema) => {
  if (!isObjectSchema(next)) return;
  dictKeyPropsSchema.value = next;
  registryVersion.value += 1;
};

const rendererRegistry = computed(() => {
  void registryVersion.value;
  return createRendererRegistry({
    initial: [
      defineRendererEntry({
        name: "dictKey",
        title: "Dict Key Selector",
        description: "Selects property keys from a business dictionary catalog.",
        propsSchema: dictKeyPropsSchema.value,
        defaultOptions: { catalogGroup: "user", allowCustom: true },
        renderer: DictKeySelect,
        tester: rankWith(5, isSlot("keyInput")),
      }),
    ],
  });
});

const runRuntimeExtractionMerge = () => {
  const extractor = createVueRuntimePropsExtractor();
  const extracted = extractor.extractPropsSchema(DictKeySelect);
  if (!extracted) return;
  lastExtractionDiagnostics.value = extracted.diagnostics;
  const merged = mergePropsSchemas(extracted.schema, dictKeyPropsSchema.value);
  handleDictKeyPropsSchemaUpdate(merged);
};

const decompiledManifest = computed(() => rendererRegistry.value.decompileToManifest());
const activeThemePreset = computed(() => THEME_PRESETS[themeKey.value]);
</script>

<template>
  <section class="space-y-4">
    <div class="rounded-lg border border-indigo-200 bg-indigo-50/60 p-3 text-xs text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200">
      {{ copy.banner }}
    </div>

    <div class="grid gap-4 lg:grid-cols-2">
      <div class="space-y-2">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-sm font-semibold">
            {{ copy.stepATitle }}
          </h2>
          <button
            type="button"
            class="jse-btn jse-btn-secondary jse-btn-sm"
            @click="runRuntimeExtractionMerge"
          >
            {{ copy.extractMerge }}
          </button>
        </div>

        <div
          v-if="lastExtractionDiagnostics.length > 0"
          class="rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200"
        >
          <strong>{{ copy.extractorDiagnostics }} ({{ lastExtractionDiagnostics.length }}):</strong>
          {{ lastExtractionDiagnostics.map((d) => `${d.propName} (${d.code})`).join(", ") }}
        </div>

        <JsonSchemaEditor
          :schema="dictKeyPropsSchema"
          :show-json-editor="false"
          :show-fullscreen="false"
          :theme-preset="activeThemePreset"
          @update:schema="handleDictKeyPropsSchemaUpdate"
        />
      </div>

      <div class="space-y-4">
        <h2 class="text-sm font-semibold">
          {{ copy.stepBTitle }}
        </h2>
        <UiSchemaEditor
          :schema="dataSchema"
          :ui-schema="uiSchema"
          :renderer-registry="rendererRegistry"
          :registry-version="registryVersion"
          @update:ui-schema="uiSchema = $event"
        />

        <details class="rounded-lg border border-slate-200 bg-white p-3 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          <summary class="cursor-pointer text-xs font-semibold text-slate-900 dark:text-slate-100">
            {{ copy.inspectManifest }}
          </summary>
          <div class="mt-2 grid gap-2 md:grid-cols-2">
            <pre class="overflow-x-auto rounded bg-slate-900 p-2 text-[11px] text-slate-100">{{ JSON.stringify(uiSchema, null, 2) }}</pre>
            <pre class="overflow-x-auto rounded bg-slate-900 p-2 text-[11px] text-slate-100">{{ JSON.stringify(decompiledManifest, null, 2) }}</pre>
          </div>
        </details>
      </div>
    </div>
  </section>
</template>
