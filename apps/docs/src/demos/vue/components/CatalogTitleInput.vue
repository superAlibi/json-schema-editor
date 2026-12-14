<script setup lang="ts">
import type { TitleInputContext } from "@jse-editor/ui-schema";
import { computed, inject, ref } from "vue";
import { PLAYGROUND_LOCALE_KEY, type ShellLocale } from "../shellI18n.ts";

const TITLES = ["Display Name", "Internal ID", "Primary Label", "Short Caption"] as const;

const props = defineProps<TitleInputContext>();
const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));

const hint = computed(() =>
  locale.value === "zh" ? "标题目录（点选写入 schema.title）" : "Title catalog (writes schema.title)",
);

const pick = (title: string) => {
  props.onUpdate(title);
  props.onCommit?.();
};
</script>

<template>
  <div
    class="flex min-w-0 flex-wrap items-center gap-1 rounded-md border border-sky-300 bg-sky-50/70 px-1.5 py-1 dark:border-sky-800 dark:bg-sky-950/40"
    data-catalog-title-input
  >
    <span class="text-[10px] font-medium text-sky-800 dark:text-sky-200">{{ hint }}</span>
    <button
      v-for="title in TITLES"
      :key="title"
      type="button"
      class="rounded px-1.5 py-0.5 text-[11px] font-medium"
      :class="
        title === modelValue
          ? 'bg-sky-600 text-white'
          : 'bg-white text-sky-800 border border-sky-200 dark:bg-slate-800 dark:text-sky-100 dark:border-sky-700'
      "
      :disabled="disabled"
      :data-pick-title="title"
      @click="pick(title)"
    >
      {{ title }}
    </button>
    <input
      class="jse-input max-w-[8rem] text-xs"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      data-catalog-title-custom
      @input="onUpdate(($event.target as HTMLInputElement).value)"
      @keydown.enter.prevent="onCommit?.()"
      @keydown.escape.prevent="onCancel?.()"
    />
  </div>
</template>
