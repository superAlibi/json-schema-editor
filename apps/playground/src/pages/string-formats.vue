<script setup lang="ts">
import { BUILTIN_STRING_FORMATS, type JSONSchema, type StringFormatsConfig } from "@jse/core";
import { JsonSchemaEditor } from "@jse/vue";
import { computed, inject, ref } from "vue";
import { THEME_PRESETS, type ThemeKey } from "../playground/themes.ts";
import { PLAYGROUND_LOCALE_KEY, PLAYGROUND_THEME_KEY, type ShellLocale } from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

/** append = string; override = array (replace builtins). */
const mode = ref<"append" | "override">("append");

const copy = computed(() =>
  locale.value === "zh"
    ? {
        blurb:
          "独立示例：用 stringFormats 自定义 string 的 format 下拉。字符串追加一种；数组覆盖全部内置（可自行组合 BUILTIN_STRING_FORMATS）。",
        append: "追加 phone",
        override: "覆盖为 email / uri / phone",
      }
    : {
        blurb:
          "Standalone demo: customize the string format picker via stringFormats. A string appends one option; an array replaces all built-ins (compose with BUILTIN_STRING_FORMATS as needed).",
        append: "Append phone",
        override: "Override → email / uri / phone",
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
      <code class="text-[11px] text-slate-500 dark:text-slate-400">{{ modeHint }}</code>
    </div>

    <JsonSchemaEditor
      :schema="dataSchema"
      :string-formats="stringFormats"
      :theme-preset="activeThemePreset"
      @update:schema="dataSchema = $event"
    />
  </section>
</template>
