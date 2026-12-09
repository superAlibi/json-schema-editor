<script setup lang="ts">
import type { JSONSchema } from "@jse/core";
import { defineRendererEntry, type EditorRendererEntry, isSlot, rankWith } from "@jse/ui-schema";
import { JsonSchemaEditor } from "@jse/vue";
import { type Component, computed, inject, ref } from "vue";
import TextExpandSymbol from "../components/TextExpandSymbol.vue";
import { initialDataSchema } from "../playground/sampleData.ts";
import { THEME_PRESETS, type ThemeKey } from "../playground/themes.ts";
import { PLAYGROUND_LOCALE_KEY, PLAYGROUND_THEME_KEY, type ShellLocale } from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        blurb:
          "独立示例：本页只注册自定义 expandSymbol renderer（TextExpandSymbol）。自定义 label 后本子槽不派发。",
      }
    : {
        blurb:
          "Standalone demo: this page only registers a custom expandSymbol renderer (TextExpandSymbol). Suppressed under a custom label.",
      },
);

const dataSchema = ref<JSONSchema>(structuredClone(initialDataSchema));

const customRenderers = computed<EditorRendererEntry<Component>[]>(() => [
  defineRendererEntry({
    name: "textExpand",
    title: "Text Expand Symbol",
    renderer: TextExpandSymbol,
    tester: rankWith(5, isSlot("expandSymbol")),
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
