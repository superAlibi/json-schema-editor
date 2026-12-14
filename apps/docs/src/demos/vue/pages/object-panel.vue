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
import CompactObjectPanel from "../components/CompactObjectPanel.vue";
import { THEME_PRESETS, type ThemeKey } from "../lib/themes.ts";
import { PLAYGROUND_LOCALE_KEY, PLAYGROUND_THEME_KEY, type ShellLocale } from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        blurb:
          '独立示例：本页只注册自定义 object typePanel（CompactObjectPanel，tester: isSlot("typePanel") + fieldTypeIs("object")）。展开 address / profile 即可看到。与其它路由互不影响。',
      }
    : {
        blurb:
          'Standalone demo: only a custom object typePanel (CompactObjectPanel; isSlot("typePanel") + fieldTypeIs("object")). Expand address / profile. Isolated from other routes.',
      },
);

const dataSchema = ref<JSONSchema>({
  type: "object",
  title: "ObjectPanelDemo",
  properties: {
    displayName: {
      type: "string",
      minLength: 1,
      description: "Default string panel (not overridden on this page)",
    },
    address: {
      type: "object",
      title: "Address",
      description: "Uses CompactObjectPanel",
      minProperties: 1,
      additionalProperties: false,
      properties: {
        city: { type: "string" },
        street: { type: "string" },
      },
      required: ["city"],
    },
    profile: {
      type: "object",
      title: "Profile",
      description: "Another object — same custom typePanel",
      properties: {
        bio: { type: "string", maxLength: 200 },
        score: { type: "integer", minimum: 0 },
      },
    },
  },
  required: ["displayName", "address"],
});

const customRenderers = computed<EditorRendererEntry<Component>[]>(() => [
  defineRendererEntry({
    name: "compactObjectPanel",
    title: "Compact object typePanel",
    renderer: CompactObjectPanel,
    tester: rankWith(5, isSlot("typePanel"), fieldTypeIs("object")),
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
