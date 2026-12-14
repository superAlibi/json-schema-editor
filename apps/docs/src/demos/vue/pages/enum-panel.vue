<script setup lang="ts">
import type { JSONSchema } from "@jse-editor/core";
import {
  defineRendererEntry,
  type EditorRendererEntry,
  fieldTypeIs,
  isSlot,
  rankWith,
} from "@jse-editor/ui-schema";
import { JsonSchemaEditor } from "@jse-editor/vue-nuxt";
import { type Component, computed, inject, ref } from "vue";
import DictEnumPanel from "../components/DictEnumPanel.vue";
import { initialDataSchema } from "../lib/sampleData.ts";
import { THEME_PRESETS, type ThemeKey } from "../lib/themes.ts";
import { PLAYGROUND_LOCALE_KEY, PLAYGROUND_THEME_KEY, type ShellLocale } from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        blurb:
          "独立示例：用 typePanel + fieldTypeIs(\"enum\") 整块替换 Choice 展开面板（DictEnumPanel，含 25 项批量导入）。不再使用已移除的 oneOfInput 嵌套槽。",
      }
    : {
        blurb:
          'Standalone demo: replace the Choice expansion panel via typePanel + fieldTypeIs("enum") (DictEnumPanel, 25-item batch). The nested oneOfInput slot is gone.',
      },
);

const dataSchema = ref<JSONSchema>(structuredClone(initialDataSchema));

const customRenderers = computed<EditorRendererEntry<Component>[]>(() => [
  defineRendererEntry({
    name: "dictEnumPanel",
    title: "Dict Enum typePanel",
    description: "Full Choice panel with atomic dictionary import.",
    defaultOptions: { preset: "countries" },
    renderer: DictEnumPanel,
    tester: rankWith(5, isSlot("typePanel"), fieldTypeIs("enum")),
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
