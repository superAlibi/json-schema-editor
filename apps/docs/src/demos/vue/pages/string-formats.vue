<script setup lang="ts">
import { BUILTIN_STRING_FORMATS, type JSONSchema, type StringFormatsConfig } from "@jse-editor/core";
import { defineRendererEntry, type EditorRendererEntry, isSlot, rankWith } from "@jse-editor/ui-schema";
import { JsonSchemaEditor } from "@jse-editor/vue-nuxt";
import { type Component, computed, inject, ref } from "vue";
import PillStringFormat from "../components/PillStringFormat.vue";
import { THEME_PRESETS, type ThemeKey } from "../lib/themes.ts";
import { PLAYGROUND_LOCALE_KEY, PLAYGROUND_THEME_KEY, type ShellLocale } from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

/** append = string; override = array (replace builtins). */
const mode = ref<"append" | "override">("append");
const useCustomFormatSlot = ref(true);

const copy = computed(() =>
  locale.value === "zh"
    ? {
        blurb:
          "独立示例：① stringFormats 配置 format 选项；② 可选注册 stringFormat 子槽（PillStringFormat）替换默认下拉。两者正交，宿主自管。",
        append: "追加 phone",
        override: "覆盖为 email / uri / phone",
        slotOn: "stringFormat 子槽：开",
        slotOff: "stringFormat 子槽：关（默认下拉）",
      }
    : {
        blurb:
          "Standalone demo: (1) stringFormats configures format options; (2) optional stringFormat child slot (PillStringFormat) replaces the default select. Orthogonal; host-owned.",
        append: "Append phone",
        override: "Override → email / uri / phone",
        slotOn: "stringFormat slot: on",
        slotOff: "stringFormat slot: off (default select)",
      },
);

const dataSchema = ref<JSONSchema>({
  type: "object",
  title: "Contact",
  properties: {
    email: { type: "string", format: "email", description: "Built-in format" },
    phone: { type: "string", description: "Try the custom phone format" },
  },
  required: ["email"],
});

const stringFormats = computed<StringFormatsConfig>(() =>
  mode.value === "append" ? "phone" : ["email", "uri", "phone"],
);

const customRenderers = computed<EditorRendererEntry<Component>[]>(() =>
  useCustomFormatSlot.value
    ? [
        defineRendererEntry({
          name: "pillStringFormat",
          title: "Pill string format",
          renderer: PillStringFormat,
          tester: rankWith(5, isSlot("stringFormat")),
        }),
      ]
    : [],
);

const activeThemePreset = computed(() => THEME_PRESETS[themeKey.value]);

const modeHint = computed(() =>
  mode.value === "append"
    ? `stringFormats = "phone" → [...${BUILTIN_STRING_FORMATS.length} builtins, "phone"]`
    : 'stringFormats = ["email", "uri", "phone"]',
);
</script>

<template>
  <section class="space-y-4">
    <p class="text-xs text-slate-500 dark:text-slate-400">
      {{ copy.blurb }}
    </p>

    <div class="flex flex-wrap items-center gap-2">
      <button
        type="button"
        class="jse-btn jse-btn-sm"
        :class="mode === 'append' ? 'jse-btn-primary' : 'jse-btn-secondary'"
        @click="mode = 'append'"
      >
        {{ copy.append }}
      </button>
      <button
        type="button"
        class="jse-btn jse-btn-sm"
        :class="mode === 'override' ? 'jse-btn-primary' : 'jse-btn-secondary'"
        @click="mode = 'override'"
      >
        {{ copy.override }}
      </button>
      <button
        type="button"
        class="jse-btn jse-btn-sm"
        :class="useCustomFormatSlot ? 'jse-btn-primary' : 'jse-btn-secondary'"
        @click="useCustomFormatSlot = !useCustomFormatSlot"
      >
        {{ useCustomFormatSlot ? copy.slotOn : copy.slotOff }}
      </button>
      <code class="text-[11px] text-slate-500 dark:text-slate-400">{{ modeHint }}</code>
    </div>

    <JsonSchemaEditor
      :schema="dataSchema"
      :string-formats="stringFormats"
      :renderers="customRenderers"
      :theme-preset="activeThemePreset"
      @update:schema="dataSchema = $event"
    />
  </section>
</template>
