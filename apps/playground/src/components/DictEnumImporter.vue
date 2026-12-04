<script setup lang="ts">
import type { EnumInputContext } from "@jse/ui-schema";
import { DefaultEnumInput } from "@jse/vue";
import { computed } from "vue";

const PRESETS: Record<string, { label: string; values: unknown[] }> = {
  countries: {
    label: "ISO Countries (25 items — 1 atomic commit)",
    values: [
      "CN",
      "US",
      "JP",
      "GB",
      "DE",
      "FR",
      "SG",
      "KR",
      "AU",
      "CA",
      "IN",
      "BR",
      "NL",
      "SE",
      "CH",
      "ES",
      "IT",
      "MX",
      "ID",
      "VN",
      "TH",
      "MY",
      "NZ",
      "IE",
      "NO",
    ],
  },
  roles: {
    label: "RBAC Roles (4 items)",
    values: ["admin", "editor", "reviewer", "viewer"],
  },
  httpStatus: {
    label: "HTTP Status Codes (6 integers)",
    values: [200, 201, 204, 400, 404, 500],
  },
};

const props = defineProps<EnumInputContext>();

const defaultPresetKey = computed(() =>
  typeof props.uiOptions?.preset === "string" ? props.uiOptions.preset : "countries",
);

const applyPreset = (presetKey: string) => {
  const preset = PRESETS[presetKey];
  if (!preset) return;
  // Atomic single-commit replacement (avoids hitting store maxCommitsPerBatch = 10)
  props.onUpdate([...preset.values]);
};
</script>

<template>
  <div class="jse-stack">
    <div
      v-if="!readOnly"
      class="flex flex-wrap items-center gap-1.5 rounded-md border border-dashed border-indigo-300 bg-indigo-50/50 p-2 dark:border-indigo-700 dark:bg-indigo-950/30"
    >
      <span class="text-xs font-medium text-indigo-700 dark:text-indigo-300">
        Batch Dictionary Import:
      </span>
      <button
        v-for="(preset, key) in PRESETS"
        :key="key"
        type="button"
        class="jse-btn jse-btn-sm"
        :class="key === defaultPresetKey ? 'jse-btn-primary' : 'jse-btn-secondary'"
        @click="applyPreset(key)"
      >
        {{ preset.label }}
      </button>
    </div>

    <!-- Reuse built-in DefaultEnumInput for manual fine-tuning -->
    <DefaultEnumInput
      :values="values"
      :value-type="valueType"
      :path="path"
      :schema="schema"
      :read-only="readOnly"
      :ui-options="uiOptions"
      :on-update="onUpdate"
    />
  </div>
</template>
