<script setup lang="ts">
import { type JSONSchema } from "@jse/core";
import { computed, inject, ref } from "vue";
import LiveFormPreview from "../components/LiveFormPreview.vue";
import { initialDataSchema } from "../playground/sampleData.ts";
import {
  PLAYGROUND_LOCALE_KEY,
  type ShellLocale,
} from "../shellI18n.ts";

const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));

const copy = computed(() =>
  locale.value === "zh"
    ? {
        blurb:
          "独立示例：用本页自带的 sample schema 驱动实时表单预览与 Ajv 校验。不读取其它页面的编辑结果。",
      }
    : {
        blurb:
          "Standalone demo: drive a live form preview and Ajv validation from this page's own sample schema.",
      },
);

const dataSchema = ref<JSONSchema>(structuredClone(initialDataSchema));
</script>

<template>
  <section class="space-y-4">
    <p class="text-xs text-slate-500 dark:text-slate-400">
      {{ copy.blurb }}
    </p>
    <LiveFormPreview :schema="dataSchema" />
  </section>
</template>
