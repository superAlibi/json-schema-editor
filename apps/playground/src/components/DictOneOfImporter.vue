<script setup lang="ts">
import type { OneOfOption } from "@jse/core";
import type { OneOfInputContext } from "@jse/ui-schema";
import { DefaultOneOfInput } from "@jse/vue";
import { type ComputedRef, computed, inject, ref, type Ref, watch } from "vue";
import {
  PLAYGROUND_LOCALE_KEY,
  type ShellLocale,
  shellMessages,
} from "../shellI18n.ts";

const PRESETS: Record<string, { label: string; options: OneOfOption[] }> = {
  countries: {
    label: "ISO Countries (25 items — 1 atomic commit)",
    options: [
      { const: "CN", title: "China" },
      { const: "US", title: "United States" },
      { const: "JP", title: "Japan" },
      { const: "GB", title: "United Kingdom" },
      { const: "DE", title: "Germany" },
      { const: "FR", title: "France" },
      { const: "SG", title: "Singapore" },
      { const: "KR", title: "South Korea" },
      { const: "AU", title: "Australia" },
      { const: "CA", title: "Canada" },
      { const: "IN", title: "India" },
      { const: "BR", title: "Brazil" },
      { const: "NL", title: "Netherlands" },
      { const: "SE", title: "Sweden" },
      { const: "CH", title: "Switzerland" },
      { const: "ES", title: "Spain" },
      { const: "IT", title: "Italy" },
      { const: "MX", title: "Mexico" },
      { const: "ID", title: "Indonesia" },
      { const: "VN", title: "Vietnam" },
      { const: "TH", title: "Thailand" },
      { const: "MY", title: "Malaysia" },
      { const: "NZ", title: "New Zealand" },
      { const: "IE", title: "Ireland" },
      { const: "NO", title: "Norway" },
    ],
  },
  roles: {
    label: "RBAC Roles (4 items)",
    options: [
      { const: "admin", title: "Administrator" },
      { const: "editor", title: "Editor" },
      { const: "reviewer", title: "Reviewer" },
      { const: "viewer", title: "Viewer" },
    ],
  },
  httpStatus: {
    label: "HTTP Status Codes (6 integers)",
    options: [
      { const: 200, title: "OK" },
      { const: 201, title: "Created" },
      { const: 204, title: "No Content" },
      { const: 400, title: "Bad Request" },
      { const: 404, title: "Not Found" },
      { const: 500, title: "Internal Server Error" },
    ],
  },
};

const props = defineProps<OneOfInputContext>();

const locale = inject<Ref<ShellLocale> | ComputedRef<ShellLocale>>(PLAYGROUND_LOCALE_KEY, ref("zh"));
const shell = computed(() => shellMessages[locale.value]);

const configuredPresetKey = computed(() =>
  typeof props.uiOptions?.preset === "string" && props.uiOptions.preset in PRESETS
    ? props.uiOptions.preset
    : "countries",
);

/** Last applied preset — drives primary button highlight after click. */
const activePresetKey = ref(configuredPresetKey.value);

watch(configuredPresetKey, (next) => {
  activePresetKey.value = next;
});

const applyPreset = (presetKey: string) => {
  const preset = PRESETS[presetKey];
  if (!preset) return;
  // Atomic single-commit replacement (avoids hitting store maxCommitsPerBatch = 10)
  props.onUpdate(preset.options.map((option) => ({ ...option })));
  activePresetKey.value = presetKey;
};
</script>

<template>
  <div class="jse-stack" style="min-width: 0; max-width: 100%;" data-jse-role="dict-oneof-importer">
    <div
      v-if="!readOnly"
      class="flex flex-wrap items-center gap-1.5 rounded-md border border-dashed border-indigo-300 bg-indigo-50/50 p-2 dark:border-indigo-700 dark:bg-indigo-950/30"
    >
      <span class="text-xs font-medium text-indigo-700 dark:text-indigo-300">
        {{ shell.batchDictionaryImport }}
      </span>
      <button
        v-for="(preset, key) in PRESETS"
        :key="key"
        type="button"
        class="jse-btn jse-btn-sm"
        :class="key === activePresetKey ? 'jse-btn-primary' : 'jse-btn-secondary'"
        :aria-pressed="key === activePresetKey"
        :data-jse-dict-preset="key"
        @click="applyPreset(key)"
      >
        {{ preset.label }}
      </button>
    </div>

    <!-- Reuse built-in DefaultOneOfInput for manual fine-tuning -->
    <DefaultOneOfInput
      :options="options"
      :value-type="valueType"
      :path="path"
      :schema="schema"
      :read-only="readOnly"
      :ui-options="uiOptions"
      :on-update="onUpdate"
    />
  </div>
</template>
