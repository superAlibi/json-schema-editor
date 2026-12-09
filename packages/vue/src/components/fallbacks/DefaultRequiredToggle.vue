<script setup lang="ts">
import type { RequiredToggleContext } from "@jse/ui-schema";
import { useTranslation } from "../../composables/useTranslation.ts";

const props = defineProps<RequiredToggleContext>();
const t = useTranslation();
</script>

<template>
  <button
    v-if="!readOnly"
    type="button"
    class="jse-req-btn"
    :class="required ? 'jse-req-btn-required' : 'jse-req-btn-optional'"
    :aria-pressed="required"
    :title="required ? t.propertyRequired : t.propertyOptional"
    data-jse-required-toggle
    data-jse-role="default-required-toggle"
    @click="props.onToggle()"
  >
    {{ required ? t.propertyRequired : t.propertyOptional }}
  </button>
</template>
