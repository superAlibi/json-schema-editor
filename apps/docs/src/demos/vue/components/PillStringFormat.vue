<script setup lang="ts">
import type { StringFormatContext } from "@jse-editor/ui-schema";

/** Host-owned stringFormat slot: pill buttons instead of the default select. */
const props = defineProps<StringFormatContext>();
</script>

<template>
  <div class="jse-field" data-pill-string-format data-jse-string-format>
    <span class="jse-label">format</span>
    <div class="flex min-w-0 flex-wrap gap-1" role="radiogroup" aria-label="String format">
      <button
        v-for="opt in options"
        :key="opt.value"
        type="button"
        :disabled="readOnly"
        class="rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors"
        :class="
          opt.value === modelValue
            ? 'border-teal-600 bg-teal-600 text-white'
            : 'border-slate-300 bg-white text-slate-600 hover:border-teal-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300'
        "
        :data-pill-format="opt.value"
        @click="props.onUpdate(opt.value)"
      >
        {{ opt.label }}
      </button>
    </div>
  </div>
</template>
