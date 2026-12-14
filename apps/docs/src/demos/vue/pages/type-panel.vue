<script setup lang="ts">
import type { EditorFieldType, JSONSchema } from "@jse-editor/core";
import {
  defineRendererEntry,
  type EditorRendererEntry,
  fieldTypeIs,
  isSlot,
  rankWith,
} from "@jse-editor/ui-schema";
import { JsonSchemaEditor } from "@jse-editor/vue-nuxt";
import { type Component, computed, inject, ref } from "vue";
import CompactStringPanel from "../components/CompactStringPanel.vue";
import PillTypeSelector from "../components/PillTypeSelector.vue";
import { THEME_PRESETS, type ThemeKey } from "../lib/themes.ts";
import { PLAYGROUND_LOCALE_KEY, PLAYGROUND_THEME_KEY, type ShellLocale } from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        blurb:
          "独立示例：自定义 typePanel（string）+ 收窄的 typeSelector。legacyFlag（boolean）被 disabledFieldTypes 禁用 → 无展开面板。与其它路由互不影响。",
      }
    : {
        blurb:
          "Standalone demo: custom string typePanel + narrowed typeSelector. legacyFlag (boolean) is disabled → no expansion panel. Isolated from other routes.",
      },
);

/** Includes an unsupported boolean so the “no blank panel” rule is visible. */
const dataSchema = ref<JSONSchema>({
  type: "object",
  title: "TypePanelDemo",
  properties: {
    displayName: {
      type: "string",
      minLength: 1,
      maxLength: 64,
      description: "Uses custom CompactStringPanel",
    },
    score: {
      type: "integer",
      minimum: 0,
      description: "Default number panel (not overridden)",
    },
    legacyFlag: {
      type: "boolean",
      description: "Unsupported under custom typeSelector → no type panel",
    },
  },
  required: ["displayName"],
});

/** Host-narrowed types; keep in sync with disabledFieldTypes below. */
const disabledFieldTypes: EditorFieldType[] = [
  "boolean",
  "null",
  "object",
  "array",
  "oneOf",
  "anyOf",
  "allOf",
  "ref",
];

const customRenderers = computed<EditorRendererEntry<Component>[]>(() => [
  defineRendererEntry({
    name: "pillTypeNarrow",
    title: "Narrowed pill type selector",
    renderer: PillTypeSelector,
    tester: rankWith(5, isSlot("typeSelector")),
  }),
  defineRendererEntry({
    name: "compactStringPanel",
    title: "Compact string type panel",
    renderer: CompactStringPanel,
    tester: rankWith(5, isSlot("typePanel"), fieldTypeIs("string")),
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
      :disabled-field-types="disabledFieldTypes"
      :theme-preset="activeThemePreset"
      @update:schema="dataSchema = $event"
    />
  </section>
</template>
