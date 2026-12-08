<script setup lang="ts">
import type { JSONSchema } from "@jse/core";
import { defineRendererEntry, type EditorRendererEntry, isSlot, rankWith } from "@jse/ui-schema";
import { JsonSchemaEditor } from "@jse/vue";
import { type Component, computed, inject, ref } from "vue";
import DictOneOfImporter from "../components/DictOneOfImporter.vue";
import { initialDataSchema } from "../playground/sampleData.ts";
import { THEME_PRESETS, type ThemeKey } from "../playground/themes.ts";
import { PLAYGROUND_LOCALE_KEY, PLAYGROUND_THEME_KEY, type ShellLocale } from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        blurb:
          "独立示例：本页只注册自定义 oneOfInput renderer（DictOneOfImporter，25 项批量）。与其它路由互不影响。",
      }
    : {
        blurb:
          "Standalone demo: this page only registers a custom oneOfInput renderer (DictOneOfImporter, 25-item batch).",
      },
);

const dataSchema = ref<JSONSchema>(structuredClone(initialDataSchema));

const customRenderers = computed<EditorRendererEntry<Component>[]>(() => [
  defineRendererEntry({
    name: "dictOneOf",
    title: "Dict OneOf Importer",
    description: "Imports labeled oneOf dictionaries in a single atomic commit.",
    defaultOptions: { preset: "countries" },
    renderer: DictOneOfImporter,
    tester: rankWith(5, isSlot("oneOfInput")),
  }),
]);

const activeThemePreset = computed(() => THEME_PRESETS[themeKey.value]);
</script>

<template>
  <section class="space-y-4">
    <p class="text-xs text-slate-500 dark:text-slate-400">
      {{ copy.blurb }}
    </p>

    <JsonSchemaEditor
      :schema="dataSchema"
      :renderers="customRenderers"
      :theme-preset="activeThemePreset"
      @update:schema="dataSchema = $event"
    />
  </section>
</template>
