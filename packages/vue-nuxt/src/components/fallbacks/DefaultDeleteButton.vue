<script setup lang="ts">
import type { DeleteButtonContext } from "@jse-editor/ui-schema";
import { Trash2 } from "lucide-vue-next";
import { useTranslation } from "@jse-editor/vue";
import JseButton from "../primitives/JseButton.vue";

const props = defineProps<DeleteButtonContext>();
const t = useTranslation();
</script>

<template>
  <JseButton
    v-if="!readOnly"
    type="button"
    variant="danger"
    size="icon"
    :aria-label="t.propertyDelete"
    data-jse-delete-property
    data-jse-role="default-delete-button"
    @click="props.onDelete()"
  >
    <Trash2 :size="14" aria-hidden="true" />
  </JseButton>
</template>
