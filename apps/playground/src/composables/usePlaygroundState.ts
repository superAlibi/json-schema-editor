import { en, isObjectSchema, type JSONSchema, zh } from "@jse/core";
import {
  createRendererRegistry,
  defineRendererEntry,
  type EditorRendererEntry,
  type EditorUiSchema,
  isSlot,
  mergePropsSchemas,
  optionIs,
  type PropsSchemaDiagnostic,
  rankWith,
} from "@jse/ui-schema";
import { createVueRuntimePropsExtractor, provideTranslation } from "@jse/vue";
import { type Component, computed, provide, ref, watch } from "vue";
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
  type ShellLocale,
  shellMessages,
} from "../shellI18n.ts";

const locale = ref<ShellLocale>("zh");
const themeKey = ref<ThemeKey>("light");

const enableCustomKey = ref(true);
const enableCustomOneOf = ref(true);
const enableCustomType = ref(false);
const showInferencer = ref(false);
const showValidator = ref(false);

const dataSchema = ref<JSONSchema>(structuredClone(initialDataSchema));
const dictKeyPropsSchema = ref(structuredClone(initialDictKeyPropsSchema));
const uiSchema = ref<EditorUiSchema>(structuredClone(initialUiSchema));

const registryVersion = ref(0);
const lastExtractionDiagnostics = ref<PropsSchemaDiagnostic[]>([]);

const shell = computed(() => shellMessages[locale.value]);

watch(
  shell,
  (messages) => {
    document.title = messages.documentTitle;
  },
  { immediate: true },
);

const customRenderers = computed<EditorRendererEntry<Component>[]>(() => {
  const entries: EditorRendererEntry<Component>[] = [];
  if (enableCustomKey.value) {
    entries.push(
      defineRendererEntry({
        name: "dictKey",
        title: "Dict Key Selector",
        description: "Selects property keys from a business dictionary catalog.",
        propsSchema: dictKeyPropsSchema.value,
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

const handleDictKeyPropsSchemaUpdate = (next: JSONSchema) => {
  if (!isObjectSchema(next)) return;
  dictKeyPropsSchema.value = next;
  registryVersion.value += 1;
};

const rendererRegistry = computed(() => {
  void registryVersion.value;
  return createRendererRegistry<Component>({
    initial: customRenderers.value,
  });
});

const runRuntimeExtractionMerge = () => {
  const extractor = createVueRuntimePropsExtractor();
  const extracted = extractor.extractPropsSchema(DictKeySelect);
  if (!extracted) return;
  lastExtractionDiagnostics.value = extracted.diagnostics;
  const merged = mergePropsSchemas(extracted.schema, dictKeyPropsSchema.value);
  handleDictKeyPropsSchemaUpdate(merged);
};

const effectiveUiSchema = computed<EditorUiSchema>(() => {
  const raw = JSON.parse(JSON.stringify(uiSchema.value)) as EditorUiSchema;
  if (!enableCustomOneOf.value) {
    for (const key of Object.keys(raw)) {
      const child = raw[key];
      if (child && typeof child === "object" && !Array.isArray(child)) {
        const options = (child as EditorUiSchema)["ui:options"];
        if (options && typeof options === "object" && !Array.isArray(options) && "preset" in options) {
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

const decompiledManifest = computed(() => rendererRegistry.value.decompileToManifest());
const activeThemePreset = computed(() => THEME_PRESETS[themeKey.value]);

/** Call once from the playground layout to wire i18n / locale injection. */
export function providePlaygroundShell() {
  provideTranslation(() => (locale.value === "zh" ? zh : en));
  provide(PLAYGROUND_LOCALE_KEY, locale);
}

/** Shared playground state (module singleton so tabs keep edits across routes). */
export function usePlaygroundState() {
  return {
    locale,
    themeKey,
    shell,
    enableCustomKey,
    enableCustomOneOf,
    enableCustomType,
    showInferencer,
    showValidator,
    dataSchema,
    dictKeyPropsSchema,
    uiSchema,
    registryVersion,
    lastExtractionDiagnostics,
    customRenderers,
    rendererRegistry,
    effectiveUiSchema,
    decompiledManifest,
    activeThemePreset,
    handleDictKeyPropsSchemaUpdate,
    runRuntimeExtractionMerge,
  };
}
