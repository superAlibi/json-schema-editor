<script setup lang="ts">
import type { JSONSchema } from "@jse-editor/core";
import { defineRendererEntry, type EditorRendererEntry, isSlot, rankWith } from "@jse-editor/ui-schema";
import { JsonSchemaEditor } from "@jse-editor/vue-nuxt";
import { type Component, computed, inject, ref } from "vue";
import DictKeySelect from "../components/DictKeySelect.vue";
import { initialDataSchema } from "../lib/sampleData.ts";
import { THEME_PRESETS, type ThemeKey } from "../lib/themes.ts";
import { PLAYGROUND_LOCALE_KEY, PLAYGROUND_THEME_KEY, type ShellLocale } from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        blurb:
          "独立示例：本页只注册自定义 keyInput renderer（DictKeySelect）。与其它路由互不影响。",
      }
    : {
        blurb:
          "Standalone demo: this page only registers a custom keyInput renderer (DictKeySelect).",
      },
);

const dataSchema = ref<JSONSchema>(structuredClone(initialDataSchema));

const customRenderers = computed<EditorRendererEntry<Component>[]>(() => [
  defineRendererEntry({
    name: "dictKey",
    title: "Dict Key Selector",
    description: "Selects property keys from a business dictionary catalog.",
    defaultOptions: { catalogGroup: "user", allowCustom: true },
    renderer: DictKeySelect,
    tester: rankWith(5, isSlot("keyInput")),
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
