<script setup lang="ts">
import type { ExpandSymbolContext } from "@jse/ui-schema";
import { ChevronDown, ChevronRight } from "lucide-vue-next";
import { useTranslation } from "../../composables/useTranslation.ts";

const props = defineProps<ExpandSymbolContext>();
const t = useTranslation();
</script>

<template>
  <button
    v-if="canExpand"
    type="button"
    class="jse-btn jse-btn-ghost jse-btn-icon"
    :aria-label="expanded ? t.collapse : t.expand"
    :aria-expanded="expanded"
    data-jse-expand-toggle
    data-jse-role="default-expand-symbol"
    @click="props.onToggle()"
  >
    <ChevronDown v-if="expanded" :size="15" aria-hidden="true" />
    <ChevronRight v-else :size="15" aria-hidden="true" />
  </button>
  <span
    v-else
    class="jse-btn jse-btn-ghost jse-btn-icon"
    aria-hidden="true"
    data-jse-expand-spacer
    data-jse-role="default-expand-symbol"
    style="visibility: hidden; pointer-events: none;"
  >
    <ChevronRight :size="15" />
  </span>
</template>
