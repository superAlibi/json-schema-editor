<script setup lang="ts">
import { en, isObjectSchema, type JSONSchema, type ObjectJSONSchema, zh } from "@jse/core";
import {
  createRendererRegistry,
  defineRendererEntry,
  type EditorRendererEntry,
  type EditorThemePreset,
  type EditorUiSchema,
  isSlot,
  mergePropsSchemas,
  optionIs,
  type PropsSchemaDiagnostic,
  rankWith,
} from "@jse/ui-schema";
import {
  createVueRuntimePropsExtractor,
  JsonSchemaEditor,
  JsonValidator,
  provideTranslation,
  SchemaInferencer,
  UiSchemaEditor,
} from "@jse/vue";
import { createNuxtUiEditorTheme } from "@jse/vue-nuxtui";
import "@jse/vue-nuxtui/styles.css";
import { createShadcnEditorTheme } from "@jse/vue-shadcn";
import "@jse/vue-shadcn/styles.css";
import { type Component, computed, ref } from "vue";
import DictKeySelect from "./components/DictKeySelect.vue";
import DictOneOfImporter from "./components/DictOneOfImporter.vue";
import LiveFormPreview from "./components/LiveFormPreview.vue";
import PillTypeSelector from "./components/PillTypeSelector.vue";

type TabId = "schema" | "ui-loop" | "preview";
type ThemeKey = "light" | "dark" | "indigo" | "emerald" | "shadcn" | "nuxtui";

const activeTab = ref<TabId>("schema");
const locale = ref<"zh" | "en">("zh");
const themeKey = ref<ThemeKey>("light");

const enableCustomKey = ref(true);
const enableCustomOneOf = ref(true);
const enableCustomType = ref(false);
const showInferencer = ref(false);
const showValidator = ref(false);

provideTranslation(() => (locale.value === "zh" ? zh : en));

// 1. Business Data Schema (strictly pure JSON Schema — zero UI noise)
const dataSchema = ref<JSONSchema>({
  type: "object",
  title: "UserProfile",
  properties: {
    userId: { type: "string", minLength: 3, description: "Unique user identifier" },
    age: { type: "integer", minimum: 0, maximum: 150, description: "User age in years" },
    country: {
      type: "string",
      oneOf: [
        { const: "CN", title: "China" },
        { const: "US", title: "United States" },
        { const: "JP", title: "Japan" },
        { const: "GB", title: "United Kingdom" },
      ],
      description: "ISO-3166 country code",
    },
    role: {
      oneOf: [
        { const: "admin", title: "Administrator" },
        { const: "editor", title: "Editor" },
        { const: "viewer", title: "Viewer" },
      ],
      description: "Product enum (labeled oneOf const choices)",
    },
    active: { type: "boolean", default: true, description: "Whether account is active" },
    paymentMethod: {
      description: "True combinator oneOf (jsonjoy-style branches)",
      oneOf: [
        {
          type: "object",
          title: "Card",
          properties: {
            brand: { type: "string" },
            last4: { type: "string", minLength: 4, maxLength: 4 },
          },
          required: ["brand", "last4"],
        },
        {
          type: "object",
          title: "Bank transfer",
          properties: {
            iban: { type: "string" },
          },
          required: ["iban"],
        },
      ],
    },
  },
  required: ["userId", "country"],
});

// 2. Editable propsSchema for DictKeySelect (demonstrates the Component-as-Function closed loop)
const dictKeyPropsSchema = ref<ObjectJSONSchema>({
  type: "object",
  title: "DictKeySelectOptions",
  description: "Configurable ui:options for DictKeySelect widget",
  properties: {
    prefix: {
      type: "string",
      description: "Optional key prefix prepended to catalog selections (e.g. usr_)",
    },
    catalogGroup: {
      type: "string",
      oneOf: [
        { const: "user", title: "User" },
        { const: "commerce", title: "Commerce" },
        { const: "geo", title: "Geo" },
      ],
      description: "Business dictionary group",
    },
    allowCustom: {
      type: "boolean",
      default: true,
      description: "Allow typing arbitrary keys outside the catalog",
    },
  },
  required: ["catalogGroup"],
  additionalProperties: false,
});

const dictOneOfPropsSchema: ObjectJSONSchema = {
  type: "object",
  title: "DictOneOfImporterOptions",
  properties: {
    preset: {
      type: "string",
      oneOf: [
        { const: "countries", title: "Countries" },
        { const: "roles", title: "Roles" },
        { const: "httpStatus", title: "HTTP Status" },
      ],
      description: "Highlighted preset dictionary button",
    },
  },
  additionalProperties: false,
};

const pillTypePropsSchema: ObjectJSONSchema = {
  type: "object",
  title: "PillTypeSelectorOptions",
  properties: {
    dense: { type: "boolean", default: false, description: "Compact pill spacing" },
  },
  additionalProperties: false,
};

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

const registryVersion = ref(0);
const lastExtractionDiagnostics = ref<PropsSchemaDiagnostic[]>([]);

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
  // Explicit propsSchema always takes precedence over extracted metadata
  const merged = mergePropsSchemas(extracted.schema, dictKeyPropsSchema.value);
  handleDictKeyPropsSchemaUpdate(merged);
};

// 3. Independent UI Definition (EditorUiSchema)
// Slot-specific oneOf importers MUST NOT use path-level `ui:renderer` — that force
// ignores testers and also replaces typeSelector/keyInput/etc. at the same path.
// Match via tester (`isSlot("oneOfInput")` + `optionIs("preset")`) and ui:options only.
const uiSchema = ref<EditorUiSchema>({
  "ui:options": { catalogGroup: "user", allowCustom: true },
  country: {
    "ui:options": { preset: "countries" },
  },
  role: {
    "ui:options": { preset: "roles" },
  },
});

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

const THEME_PRESETS: Record<ThemeKey, EditorThemePreset<Component>> = {
  light: {
    name: "default-light",
    classes: { root: "rounded-xl shadow-sm" },
  },
  dark: {
    name: "dark",
    tokens: {
      "--jse-bg": "#0f172a",
      "--jse-bg-subtle": "#1e293b",
      "--jse-bg-hover": "#334155",
      "--jse-fg": "#f1f5f9",
      "--jse-fg-muted": "#94a3b8",
      "--jse-border": "#334155",
      "--jse-accent": "#60a5fa",
      "--jse-accent-fg": "#0f172a",
    },
    classes: { root: "rounded-xl shadow-lg" },
  },
  indigo: {
    name: "indigo-tailwind",
    tokens: {
      "--jse-accent": "#4f46e5",
      "--jse-border": "#c7d2fe",
      "--jse-bg-subtle": "#eef2ff",
    },
    classes: {
      root: "rounded-2xl shadow-md ring-1 ring-indigo-200",
      header: "bg-indigo-50/80",
    },
  },
  emerald: {
    name: "emerald-tailwind",
    tokens: {
      "--jse-accent": "#059669",
      "--jse-border": "#a7f3d0",
      "--jse-bg-subtle": "#ecfdf5",
    },
    classes: {
      root: "rounded-2xl shadow-md ring-1 ring-emerald-200",
      header: "bg-emerald-50/80",
    },
  },
  shadcn: createShadcnEditorTheme({
    classes: {
      root: "jse-shadcn rounded-xl shadow-sm",
    },
  }),
  nuxtui: createNuxtUiEditorTheme({
    classes: {
      root: "jse-nuxtui rounded-xl shadow-sm",
    },
  }),
};

const activeThemePreset = computed(() => THEME_PRESETS[themeKey.value]);
</script>

<template>
  <div
    class="min-h-screen bg-slate-50 text-slate-900 transition-colors"
    :class="{ 'dark bg-slate-950 text-slate-100': themeKey === 'dark' }"
  >
    <header class="border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div>
          <h1 class="text-base font-bold tracking-tight">
            @jse Monorepo Playground
          </h1>
          <p class="text-xs text-slate-500 dark:text-slate-400">
            Data Schema (@jse/core) · UI Definition &amp; propsSchema (@jse/ui-schema) · Vue 3 View (@jse/vue)
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <select
            v-model="themeKey"
            class="jse-select w-auto text-xs"
            aria-label="Theme preset"
          >
            <option value="light">Theme: Default Light</option>
            <option value="dark">Theme: Dark</option>
            <option value="indigo">Theme: Indigo Tailwind</option>
            <option value="emerald">Theme: Emerald Tailwind</option>
            <option value="shadcn">Theme: shadcn key/title inputs</option>
            <option value="nuxtui">Theme: Nuxt UI key/title inputs</option>
          </select>

          <button
            type="button"
            class="jse-btn jse-btn-secondary jse-btn-sm"
            @click="locale = locale === 'zh' ? 'en' : 'zh'"
          >
            {{ locale === "zh" ? "中文 / EN" : "EN / 中文" }}
          </button>

          <button
            type="button"
            class="jse-btn jse-btn-secondary jse-btn-sm"
            @click="showInferencer = true"
          >
            Infer from JSON
          </button>

          <button
            type="button"
            class="jse-btn jse-btn-primary jse-btn-sm"
            @click="showValidator = true"
          >
            Validate JSON
          </button>
        </div>
      </div>

      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-2 dark:border-slate-800">
        <nav class="flex items-center gap-1" role="tablist">
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'schema'"
            class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
            :class="
              activeTab === 'schema'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            "
            @click="activeTab = 'schema'"
          >
            1. Schema Editor (Data Schema)
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'ui-loop'"
            class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
            :class="
              activeTab === 'ui-loop'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            "
            @click="activeTab = 'ui-loop'"
          >
            2. UI Definition &amp; propsSchema Closed Loop
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'preview'"
            class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
            :class="
              activeTab === 'preview'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            "
            @click="activeTab = 'preview'"
          >
            3. Live Form Preview (Zero-Storybook)
          </button>
        </nav>

        <div v-if="activeTab === 'schema'" class="flex flex-wrap items-center gap-3 text-xs">
          <label class="flex items-center gap-1.5 cursor-pointer">
            <input v-model="enableCustomKey" type="checkbox" />
            <span>Custom <code>keyInput</code></span>
          </label>
          <label class="flex items-center gap-1.5 cursor-pointer">
            <input v-model="enableCustomOneOf" type="checkbox" />
            <span>Custom <code>oneOfInput</code> (25-item batch)</span>
          </label>
          <label class="flex items-center gap-1.5 cursor-pointer">
            <input v-model="enableCustomType" type="checkbox" />
            <span>Custom <code>typeSelector</code></span>
          </label>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-7xl p-4">
      <!-- Tab 1: Data Schema Editor -->
      <section v-if="activeTab === 'schema'" class="space-y-4">
        <JsonSchemaEditor
          :schema="dataSchema"
          :renderers="customRenderers"
          :editor-ui-schema="effectiveUiSchema"
          :theme-preset="activeThemePreset"
          @update:schema="dataSchema = $event"
        />
      </section>

      <!-- Tab 2: UI Definition & propsSchema Meta Closed Loop -->
      <section v-else-if="activeTab === 'ui-loop'" class="space-y-4">
        <div class="rounded-lg border border-indigo-200 bg-indigo-50/60 p-3 text-xs text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200">
          <strong>Closed-Loop Meta Demo:</strong>
          Edit <code>DictKeySelect</code>'s <code>propsSchema</code> on the left (using our own <code>JsonSchemaEditor</code>)
          or click <em>Extract via Vue Runtime Extractor</em> — then configure its <code>ui:options</code> in
          <code>UiSchemaEditor</code> on the right (validated live against that <code>propsSchema</code>).
          Switch back to Tab 1 to see your changes take effect immediately!
        </div>

        <div class="grid gap-4 lg:grid-cols-2">
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-sm font-semibold">
                Step A: Edit <code>DictKeySelect.propsSchema</code>
              </h2>
              <button
                type="button"
                class="jse-btn jse-btn-secondary jse-btn-sm"
                @click="runRuntimeExtractionMerge"
              >
                Extract via Vue Runtime Extractor &amp; Merge
              </button>
            </div>

            <div
              v-if="lastExtractionDiagnostics.length > 0"
              class="rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200"
            >
              <strong>Extractor diagnostics ({{ lastExtractionDiagnostics.length }}):</strong>
              {{ lastExtractionDiagnostics.map((d) => `${d.propName} (${d.code})`).join(", ") }}
            </div>

            <JsonSchemaEditor
              :schema="dictKeyPropsSchema"
              :show-json-editor="false"
              :show-fullscreen="false"
              :theme-preset="activeThemePreset"
              @update:schema="handleDictKeyPropsSchemaUpdate"
            />
          </div>

          <div class="space-y-4">
            <h2 class="text-sm font-semibold">
              Step B: Configure <code>EditorUiSchema</code> (Validated by live <code>propsSchema</code>)
            </h2>
            <UiSchemaEditor
              :schema="dataSchema"
              :ui-schema="uiSchema"
              :renderer-registry="rendererRegistry"
              :registry-version="registryVersion"
              @update:ui-schema="uiSchema = $event"
            />

            <details class="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
              <summary class="cursor-pointer text-xs font-semibold">
                Inspect Decompiled Pure-JSON Component Manifest &amp; EditorUiSchema
              </summary>
              <div class="mt-2 grid gap-2 md:grid-cols-2">
                <pre class="rounded bg-slate-900 p-2 text-[11px] text-slate-100 overflow-x-auto">{{ JSON.stringify(uiSchema, null, 2) }}</pre>
                <pre class="rounded bg-slate-900 p-2 text-[11px] text-slate-100 overflow-x-auto">{{ JSON.stringify(decompiledManifest, null, 2) }}</pre>
              </div>
            </details>
          </div>
        </div>
      </section>

      <!-- Tab 3: Live Form Preview -->
      <section v-else>
        <LiveFormPreview :schema="dataSchema" />
      </section>
    </main>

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
  </div>
</template>
