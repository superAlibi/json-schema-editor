<script setup lang="ts">
import { JsonSchemaEditor, UiSchemaEditor } from "@jse/vue";
import { usePlaygroundState } from "../composables/usePlaygroundState.ts";

const {
  shell,
  dataSchema,
  dictKeyPropsSchema,
  uiSchema,
  registryVersion,
  lastExtractionDiagnostics,
  rendererRegistry,
  decompiledManifest,
  activeThemePreset,
  handleDictKeyPropsSchemaUpdate,
  runRuntimeExtractionMerge,
} = usePlaygroundState();
</script>

<template>
  <section class="space-y-4">
    <div class="rounded-lg border border-indigo-200 bg-indigo-50/60 p-3 text-xs text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200">
      {{ shell.closedLoopBanner }}
    </div>

    <div class="grid gap-4 lg:grid-cols-2">
      <div class="space-y-2">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-sm font-semibold">
            {{ shell.stepATitle }}
          </h2>
          <button
            type="button"
            class="jse-btn jse-btn-secondary jse-btn-sm"
            @click="runRuntimeExtractionMerge"
          >
            {{ shell.extractMerge }}
          </button>
        </div>

        <div
          v-if="lastExtractionDiagnostics.length > 0"
          class="rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200"
        >
          <strong>{{ shell.extractorDiagnostics }} ({{ lastExtractionDiagnostics.length }}):</strong>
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
          {{ shell.stepBTitle }}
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
            {{ shell.inspectManifest }}
          </summary>
          <div class="mt-2 grid gap-2 md:grid-cols-2">
            <pre class="rounded bg-slate-900 p-2 text-[11px] text-slate-100 overflow-x-auto">{{ JSON.stringify(uiSchema, null, 2) }}</pre>
            <pre class="rounded bg-slate-900 p-2 text-[11px] text-slate-100 overflow-x-auto">{{ JSON.stringify(decompiledManifest, null, 2) }}</pre>
          </div>
        </details>
      </div>
    </div>
  </section>
</template>
