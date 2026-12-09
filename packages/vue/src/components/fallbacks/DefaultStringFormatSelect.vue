<script setup lang="ts">
import type { StringFormatContext } from "@jse/ui-schema";
import { useId } from "vue";
import { useTranslation } from "../../composables/useTranslation.ts";
import JseSelect from "../primitives/JseSelect.vue";

const props = defineProps<StringFormatContext>();
const t = useTranslation();
const formatId = useId();
</script>

<template>
  <div class="jse-field" data-jse-string-format data-jse-role="default-string-format">
    <label :for="formatId" class="jse-label">{{ t.stringFormatLabel }}</label>
    <JseSelect
      :id="formatId"
      :model-value="modelValue"
      :options="options"
      :disabled="readOnly"
      data-jse-string-format-select
      @update:model-value="(v) => props.onUpdate(v)"
    />
  </div>
</template>
