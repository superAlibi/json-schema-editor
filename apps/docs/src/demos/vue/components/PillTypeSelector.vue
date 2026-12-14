<script setup lang="ts">
import type { TypeSelectorContext } from "@jse-editor/ui-schema";

const props = defineProps<TypeSelectorContext>();
</script>

<template>
  <!--
    Host-owned layout: cap width so pills wrap inside the visual panel.
    Without max-width, flex-wrap prefers one long row and overflows .jse-property-actions.
  -->
  <div
    class="flex min-w-0 max-w-[13.5rem] flex-wrap items-center justify-end gap-1"
    role="radiogroup"
    aria-label="Field type"
  >
    <button
      v-for="opt in props.options"
      :key="opt"
      type="button"
      :disabled="props.readOnly"
      class="rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors border"
      :class="
        opt === props.modelValue
          ? 'bg-indigo-600 text-white border-indigo-600'
          : 'bg-white text-slate-600 border-slate-300 hover:border-indigo-400 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600'
      "
      @click="props.onUpdate(opt)"
    >
      {{ opt }}
    </button>
  </div>
</template>
