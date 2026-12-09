<script setup lang="ts">
import type { JSONSchema } from "@jse/core";
import { JsonSchemaEditor, JsonValidator, SchemaInferencer } from "@jse/vue";
import { computed, inject, ref } from "vue";
import { initialDataSchema } from "../playground/sampleData.ts";
import { THEME_PRESETS, type ThemeKey } from "../playground/themes.ts";
import { PLAYGROUND_LOCALE_KEY, PLAYGROUND_THEME_KEY, type ShellLocale } from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        inferFromJson: "从 JSON 推断",
        validateJson: "校验 JSON",
        blurb:
          "独立示例：默认 Schema 编辑器（无自定义插槽）。自定义 keyInput / enum typePanel / typeSelector / stringFormats 见各自路由。",
      }
    : {
        inferFromJson: "Infer from JSON",
        validateJson: "Validate JSON",
        blurb:
          "Standalone demo: default schema editor (no custom slots). See separate routes for custom keyInput / enum typePanel / typeSelector / stringFormats.",
      },
);

const dataSchema = ref<JSONSchema>(structuredClone(initialDataSchema));
const showInferencer = ref(false);
const showValidator = ref(false);

const activeThemePreset = computed(() => THEME_PRESETS[themeKey.value]);
</script>

<template>
  <section class="space-y-4">
    <p class="text-xs text-slate-500 dark:text-slate-400">
      {{ copy.blurb }}
    </p>

    <div class="flex flex-wrap items-center justify-end gap-2">
      <button
        type="button"
        class="jse-btn jse-btn-secondary jse-btn-sm"
        @click="showInferencer = true"
      >
        {{ copy.inferFromJson }}
      </button>
      <button
        type="button"
        class="jse-btn jse-btn-primary jse-btn-sm"
        @click="showValidator = true"
      >
        {{ copy.validateJson }}
      </button>
    </div>

    <JsonSchemaEditor
      :schema="dataSchema"
      :theme-preset="activeThemePreset"
      @update:schema="dataSchema = $event"
    />

    <SchemaInferencer
      :visible="showInferencer"
      @update:visible="showInferencer = $event"
      @schema-inferred="dataSchema = $event"
    />
    <JsonValidator
      :visible="showValidator"
      :schema="dataSchema"
      @update:visible="showValidator = $event"
    />
  </section>
</template>
