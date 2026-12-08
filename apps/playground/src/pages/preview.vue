<script setup lang="ts">
import LiveFormPreview from "../components/LiveFormPreview.vue";
import { usePlaygroundState } from "../composables/usePlaygroundState.ts";

const { dataSchema } = usePlaygroundState();
</script>

<template>
  <section>
    <LiveFormPreview :schema="dataSchema" />
  </section>
</template>
