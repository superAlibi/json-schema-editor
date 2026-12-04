<script setup lang="ts">
import type { EnumInputContext } from "@jse/core";
import { defineComponent } from "vue";
import { useEditorComponents } from "../../composables/useEditorComponents.ts";
import DefaultEnumInput from "./DefaultEnumInput.vue";

const props = defineProps<EnumInputContext>();
const registry = useEditorComponents();

const SlotRenderer = defineComponent({
  name: "EnumInputSlotRenderer",
  setup() {
    return () => {
      const slot = registry.value.enumInputSlot;
      if (slot) {
        return slot(props);
      }
      return null;
    };
  },
});
</script>

<template>
  <SlotRenderer v-if="registry.enumInputSlot" />
  <component
    v-else-if="registry.enumInput"
    :is="registry.enumInput"
    :values="values"
    :value-type="valueType"
    :path="path"
    :schema="schema"
    :read-only="readOnly"
    :on-update="onUpdate"
  />
  <DefaultEnumInput
    v-else
    :values="values"
    :value-type="valueType"
    :path="path"
    :schema="schema"
    :read-only="readOnly"
    :on-update="onUpdate"
  />
</template>
