<script setup lang="ts">
import type { JSONSchema } from "@jse-editor/core";
import { defineRendererEntry, type EditorRendererEntry, isSlot, rankWith } from "@jse-editor/ui-schema";
import { JsonSchemaEditor } from "@jse-editor/vue-nuxt";
import { type Component, computed, inject, ref } from "vue";
import CatalogTitleInput from "../components/CatalogTitleInput.vue";
import { initialDataSchema } from "../lib/sampleData.ts";
import { THEME_PRESETS, type ThemeKey } from "../lib/themes.ts";
import { PLAYGROUND_LOCALE_KEY, PLAYGROUND_THEME_KEY, type ShellLocale } from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        blurb:
          "独立示例：本页只注册自定义 titleInput renderer（CatalogTitleInput）。点击属性 title 进入编辑即可看到。与其它路由互不影响。",
      }
    : {
        blurb:
          "Standalone demo: this page only registers a custom titleInput renderer (CatalogTitleInput). Click a property title to edit. Isolated from other routes.",
      },
);

const dataSchema = ref<JSONSchema>(structuredClone(initialDataSchema));

const customRenderers = computed<EditorRendererEntry<Component>[]>(() => [
  defineRendererEntry({
    name: "catalogTitle",
    title: "Catalog Title Input",
    renderer: CatalogTitleInput,
    tester: rankWith(5, isSlot("titleInput")),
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
      :hide-property-meta="false"
      :theme-preset="activeThemePreset"
      @update:schema="dataSchema = $event"
    />
  </section>
</template>
