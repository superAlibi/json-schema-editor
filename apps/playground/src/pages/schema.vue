<script setup lang="ts">
import { type JSONSchema } from "@jse/core";
import {
  defineRendererEntry,
  type EditorRendererEntry,
  type EditorUiSchema,
  isSlot,
  optionIs,
  rankWith,
} from "@jse/ui-schema";
import { JsonSchemaEditor, JsonValidator, SchemaInferencer } from "@jse/vue";
import { type Component, computed, inject, ref } from "vue";
import DictKeySelect from "../components/DictKeySelect.vue";
import DictOneOfImporter from "../components/DictOneOfImporter.vue";
import PillTypeSelector from "../components/PillTypeSelector.vue";
import {
  dictOneOfPropsSchema,
  initialDataSchema,
  initialDictKeyPropsSchema,
  initialUiSchema,
  pillTypePropsSchema,
} from "../playground/sampleData.ts";
import { THEME_PRESETS, type ThemeKey } from "../playground/themes.ts";
import {
  PLAYGROUND_LOCALE_KEY,
  PLAYGROUND_THEME_KEY,
  type ShellLocale,
} from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));
const themeKey = inject(PLAYGROUND_THEME_KEY, ref<ThemeKey>("light"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        customKeyInput: "自定义 keyInput",
        customOneOfInput: "自定义 oneOfInput（25 项批量）",
        customTypeSelector: "自定义 typeSelector",
        inferFromJson: "从 JSON 推断",
        validateJson: "校验 JSON",
        blurb:
          "独立示例：在本页注册自定义 renderer，编辑业务 data schema。与其它路由互不影响。",
      }
    : {
        customKeyInput: "Custom keyInput",
        customOneOfInput: "Custom oneOfInput (25-item batch)",
        customTypeSelector: "Custom typeSelector",
        inferFromJson: "Infer from JSON",
        validateJson: "Validate JSON",
        blurb:
          "Standalone demo: register custom renderers and edit a business data schema on this page only.",
      },
);

const dataSchema = ref<JSONSchema>(structuredClone(initialDataSchema));
const uiSchema = ref<EditorUiSchema>(structuredClone(initialUiSchema));
const dictKeyPropsSchema = structuredClone(initialDictKeyPropsSchema);

const enableCustomKey = ref(true);
const enableCustomOneOf = ref(true);
const enableCustomType = ref(false);
const showInferencer = ref(false);
const showValidator = ref(false);

const customRenderers = computed<EditorRendererEntry<Component>[]>(() => {
  const entries: EditorRendererEntry<Component>[] = [];
  if (enableCustomKey.value) {
    entries.push(
      defineRendererEntry({
        name: "dictKey",
        title: "Dict Key Selector",
        description: "Selects property keys from a business dictionary catalog.",
        propsSchema: dictKeyPropsSchema,
        defaultOptions: { catalogGroup: "user", allowCustom: true },
        renderer: DictKeySelect,
        tester: rankWith(5, isSlot("keyInput")),
      }),
    );
  }
  if (enableCustomOneOf.value) {
    entries.push(
      defineRendererEntry({
        name: "dictOneOf",
        title: "Dict OneOf Importer",
        description: "Imports labeled oneOf dictionaries in a single atomic commit.",
        propsSchema: dictOneOfPropsSchema,
        defaultOptions: { preset: "countries" },
        renderer: DictOneOfImporter,
        tester: rankWith(5, isSlot("oneOfInput"), optionIs("preset")),
      }),
    );
  }
  if (enableCustomType.value) {
    entries.push(
      defineRendererEntry({
        name: "pillType",
        title: "Pill Type Selector",
        description: "Radio pill buttons for quick field type switching.",
        propsSchema: pillTypePropsSchema,
        renderer: PillTypeSelector,
        tester: rankWith(5, isSlot("typeSelector")),
      }),
    );
  }
  return entries;
});

const effectiveUiSchema = computed<EditorUiSchema>(() => {
  const raw = JSON.parse(JSON.stringify(uiSchema.value)) as EditorUiSchema;
  if (!enableCustomOneOf.value) {
    for (const key of Object.keys(raw)) {
      const child = raw[key];
      if (child && typeof child === "object" && !Array.isArray(child)) {
        const options = (child as EditorUiSchema)["ui:options"];
        if (
          options &&
          typeof options === "object" &&
          !Array.isArray(options) &&
          "preset" in options
        ) {
          const nextOptions = { ...options };
          delete nextOptions.preset;
          if (Object.keys(nextOptions).length === 0) {
            delete (child as EditorUiSchema)["ui:options"];
          } else {
            (child as EditorUiSchema)["ui:options"] = nextOptions;
          }
        }
      }
    }
  }
  if (enableCustomType.value) {
    raw["ui:renderer"] = "pillType";
  }
  return raw;
});

const activeThemePreset = computed(() => THEME_PRESETS[themeKey.value]);
</script>

<template>
  <section class="space-y-4">
    <p class="text-xs text-slate-500 dark:text-slate-400">
      {{ copy.blurb }}
    </p>

    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-3 text-xs">
        <label class="flex cursor-pointer items-center gap-1.5">
          <input v-model="enableCustomKey" type="checkbox" />
          <span>{{ copy.customKeyInput }}</span>
        </label>
        <label class="flex cursor-pointer items-center gap-1.5">
          <input v-model="enableCustomOneOf" type="checkbox" />
          <span>{{ copy.customOneOfInput }}</span>
        </label>
        <label class="flex cursor-pointer items-center gap-1.5">
          <input v-model="enableCustomType" type="checkbox" />
          <span>{{ copy.customTypeSelector }}</span>
        </label>
      </div>

      <div class="flex flex-wrap items-center gap-2">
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
      :renderers="customRenderers"
      :editor-ui-schema="effectiveUiSchema"
      :theme-preset="activeThemePreset"
      @update:schema="dataSchema = $event"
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
