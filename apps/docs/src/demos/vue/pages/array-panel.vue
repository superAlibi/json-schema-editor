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
import CompactArrayPanel from "../components/CompactArrayPanel.vue";
import { THEME_PRESETS, type ThemeKey } from "../lib/themes.ts";
import { PLAYGROUND_LOCALE_KEY, PLAYGROUND_THEME_KEY, type ShellLocale } from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        blurb:
          '独立示例：本页只注册自定义 array typePanel（CompactArrayPanel，tester: isSlot("typePanel") + fieldTypeIs("array")）。展开 tags / scores 即可看到。与其它路由互不影响。',
      }
    : {
        blurb:
          'Standalone demo: only a custom array typePanel (CompactArrayPanel; isSlot("typePanel") + fieldTypeIs("array")). Expand tags / scores. Isolated from other routes.',
      },
);

const dataSchema = ref<JSONSchema>({
  type: "object",
  title: "ArrayPanelDemo",
  properties: {
    displayName: {
      type: "string",
      minLength: 1,
      description: "Default string panel (not overridden on this page)",
    },
    tags: {
      type: "array",
      title: "Tags",
      description: "Uses CompactArrayPanel",
      minItems: 1,
      uniqueItems: true,
      items: { type: "string", minLength: 1 },
    },
    scores: {
      type: "array",
      title: "Scores",
      description: "Another array — same custom typePanel",
      maxItems: 10,
      items: { type: "integer", minimum: 0 },
    },
  },
  required: ["displayName", "tags"],
});

const customRenderers = computed<EditorRendererEntry<Component>[]>(() => [
  defineRendererEntry({
    name: "compactArrayPanel",
    title: "Compact array typePanel",
    renderer: CompactArrayPanel,
    tester: rankWith(5, isSlot("typePanel"), fieldTypeIs("array")),
    defaultOptions: { showHint: true },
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
