<script setup lang="ts">
import type { ExpandSymbolContext } from "@jse-editor/ui-schema";
import { computed, inject, ref } from "vue";
import { PLAYGROUND_LOCALE_KEY, type ShellLocale } from "../shellI18n.ts";

const props = defineProps<ExpandSymbolContext>();
const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));

const label = computed(() => {
  if (!props.canExpand) return "·";
  if (locale.value === "zh") return props.expanded ? "收起" : "展开";
  return props.expanded ? "Hide" : "Show";
});
</script>

<template>
  <button
    v-if="canExpand"
    type="button"
    class="rounded border border-teal-600 bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-800 dark:border-teal-500 dark:bg-teal-950 dark:text-teal-100"
    :aria-expanded="expanded"
    data-jse-expand-toggle
    data-text-expand-symbol
    @click="props.onToggle()"
  >
    {{ label }}
  </button>
  <span
    v-else
    class="inline-block w-8 text-center text-[10px] text-slate-300"
    aria-hidden="true"
    data-jse-expand-spacer
    data-text-expand-symbol
  >
    {{ label }}
  </span>
</template>
