<script setup lang="ts">
import {
  ALL_EDITOR_FIELD_TYPES,
  type EditorFieldType,
  type JSONSchema,
} from "@jse-editor/core";
import { JsonSchemaEditor, JsonValidator, SchemaInferencer } from "@jse-editor/vue-nuxt";
import { computed, inject, ref } from "vue";
import { initialDataSchema } from "../lib/sampleData.ts";
import { THEME_PRESETS, type ThemeKey } from "../lib/themes.ts";
import { PLAYGROUND_LOCALE_KEY, PLAYGROUND_THEME_KEY, type ShellLocale } from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        inferFromJson: "从 JSON 推断",
        validateJson: "校验 JSON",
        rootType: "根类型 rootType",
        blurb:
          "独立示例：默认 Schema 编辑器。可用下方 rootType 切换根 schema 类型（宿主 props，非编辑器 toolbar）。自定义 keyInput / enum typePanel / typeSelector / stringFormats 见各自路由。",
      }
    : {
        inferFromJson: "Infer from JSON",
        validateJson: "Validate JSON",
        rootType: "Root type (rootType)",
        blurb:
          "Standalone demo: default schema editor. Use rootType below to switch the root schema type (host prop — not an editor toolbar control). See separate routes for custom keyInput / enum typePanel / typeSelector / stringFormats.",
      },
);

const dataSchema = ref<JSONSchema>(structuredClone(initialDataSchema));
const rootType = ref<EditorFieldType>("object");
const showInferencer = ref(false);
const showValidator = ref(false);

const activeThemePreset = computed(() => THEME_PRESETS[themeKey.value]);

const onRootTypeSelect = (event: Event) => {
  const value = (event.target as HTMLSelectElement).value as EditorFieldType;
  rootType.value = value;
};
</script>

<template>
  <section class="space-y-4">
    <p class="text-xs text-slate-500 dark:text-slate-400">
      {{ copy.blurb }}
    </p>

    <div class="flex flex-wrap items-center justify-between gap-2">
      <label class="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
        <span>{{ copy.rootType }}</span>
        <select
          class="jse-btn jse-btn-secondary jse-btn-sm"
          data-jse-demo-root-type
          :value="rootType"
          @change="onRootTypeSelect"
        >
          <option v-for="type in ALL_EDITOR_FIELD_TYPES" :key="type" :value="type">
            {{ type }}
          </option>
        </select>
      </label>

      <div class="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          class="jse-btn jse-btn-secondary jse-btn-sm"
          @click="showInferencer = true"
        >
          {{ copy.inferFromJson }}
        </button>
        <button
          type="button"
          class="jse-btn jse-btn-primary jse-btn-sm"
          @click="showValidator = true"
        >
          {{ copy.validateJson }}
        </button>
      </div>
    </div>

    <JsonSchemaEditor
      :schema="dataSchema"
      :root-type="rootType"
      :theme-preset="activeThemePreset"
      @update:schema="dataSchema = $event"
      @update:root-type="rootType = $event"
    />

    <SchemaInferencer
      :visible="showInferencer"
      @update:visible="showInferencer = $event"
      @schema-inferred="dataSchema = $event"
    />
    <JsonValidator
      :visible="showValidator"
      :schema="dataSchema"
      @update:visible="showValidator = $event"
    />
  </section>
</template>
