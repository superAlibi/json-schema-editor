<script setup lang="ts">
import type { RequiredToggleContext } from "@jse-editor/ui-schema";
import { computed, inject, ref } from "vue";
import { PLAYGROUND_LOCALE_KEY, type ShellLocale } from "../shellI18n.ts";

const props = defineProps<RequiredToggleContext>();
const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));

const label = computed(() => {
  if (locale.value === "zh") return props.required ? "必填 ★" : "可选 ○";
  return props.required ? "Required ★" : "Optional ○";
});
</script>

<template>
  <button
    v-if="!readOnly"
    type="button"
    class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors"
    :class="
      props.required
        ? 'border-rose-600 bg-rose-600 text-white'
        : 'border-slate-300 bg-white text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300'
    "
    :aria-pressed="props.required"
    data-chip-required-toggle
    data-jse-required-toggle
    @click="props.onToggle()"
  >
    {{ label }}
  </button>
</template>
