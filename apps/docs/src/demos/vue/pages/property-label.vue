<script setup lang="ts">
import type { JSONSchema } from "@jse-editor/core";
import { defineRendererEntry, type EditorRendererEntry, isSlot, rankWith } from "@jse-editor/ui-schema";
import { JsonSchemaEditor } from "@jse-editor/vue-nuxt";
import { type Component, computed, inject, ref } from "vue";
import CompactPropertyLabel from "../components/CompactPropertyLabel.vue";
import { initialDataSchema } from "../lib/sampleData.ts";
import { THEME_PRESETS, type ThemeKey } from "../lib/themes.ts";
import { PLAYGROUND_LOCALE_KEY, PLAYGROUND_THEME_KEY, type ShellLocale } from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        blurb:
          "独立示例：自定义 label 父槽整块接管属性行（key/title/type/必填/删除）。此时 keyInput / titleInput / typeSelector 等子槽不生效。与其它路由互不影响。",
      }
    : {
        blurb:
          "Standalone demo: custom label parent slot takes over the property row (key/title/type/required/delete). Child slots are suppressed. Isolated from other routes.",
      },
);

const dataSchema = ref<JSONSchema>(structuredClone(initialDataSchema));

const customRenderers = computed<EditorRendererEntry<Component>[]>(() => [
  defineRendererEntry({
    name: "compactPropertyLabel",
    title: "Compact property label",
    renderer: CompactPropertyLabel,
    tester: rankWith(5, isSlot("label")),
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
