<script setup lang="ts">
import type { DeleteButtonContext } from "@jse-editor/ui-schema";
import { computed, inject, ref } from "vue";
import { PLAYGROUND_LOCALE_KEY, type ShellLocale } from "../shellI18n.ts";

const props = defineProps<DeleteButtonContext>();
const locale = inject(PLAYGROUND_LOCALE_KEY, ref<ShellLocale>("zh"));

const label = computed(() => (locale.value === "zh" ? "删除属性" : "Remove field"));
</script>

<template>
  <button
    v-if="!readOnly"
    type="button"
    class="rounded border border-red-300 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700 hover:bg-red-100 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200"
    data-text-delete-button
    data-jse-delete-property
    @click="props.onDelete()"
  >
    {{ label }}
  </button>
</template>
