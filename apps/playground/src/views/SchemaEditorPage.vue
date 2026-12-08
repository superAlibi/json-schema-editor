<script setup lang="ts">
import { JsonSchemaEditor } from "@jse/vue";
import { usePlaygroundState } from "../composables/usePlaygroundState.ts";

const {
  dataSchema,
  customRenderers,
  effectiveUiSchema,
  activeThemePreset,
} = usePlaygroundState();
</script>

<template>
  <section class="space-y-4">
    <JsonSchemaEditor
      :schema="dataSchema"
      :renderers="customRenderers"
      :editor-ui-schema="effectiveUiSchema"
      :theme-preset="activeThemePreset"
      @update:schema="dataSchema = $event"
    />
  </section>
</template>
