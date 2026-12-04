<script setup lang="ts">
import { normalizeEnumValues } from "@jse/core";
import type { EnumInputContext } from "@jse/ui-schema";
import { ref } from "vue";
import { useTranslation } from "../../composables/useTranslation.ts";
import JseButton from "../primitives/JseButton.vue";
import JseChip from "../primitives/JseChip.vue";
import JseInput from "../primitives/JseInput.vue";

const props = defineProps<EnumInputContext>();

const t = useTranslation();
const draft = ref("");

const parseDraft = (raw: string): unknown => {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (props.valueType === "number") {
    const num = Number(trimmed);
    return Number.isNaN(num) ? undefined : num;
  }
  if (props.valueType === "integer") {
    const num = Number(trimmed);
    return Number.isNaN(num) ? undefined : Math.trunc(num);
  }
  if (props.valueType === "boolean") {
    if (trimmed === "true") return true;
    if (trimmed === "false") return false;
    return undefined;
  }
  if (props.valueType === "mixed") {
    try {
      return JSON.parse(trimmed);
    } catch {
      return trimmed;
    }
  }
  return trimmed;
};

const handleAdd = () => {
  if (props.readOnly) return;
  const parsed = parseDraft(draft.value);
  if (parsed === undefined) return;
  const next = normalizeEnumValues([...props.values, parsed], props.valueType);
  props.onUpdate(next);
  draft.value = "";
};

const handleRemove = (index: number) => {
  if (props.readOnly) return;
  const next = [...props.values];
  next.splice(index, 1);
  props.onUpdate(next);
};

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === "Enter") {
    event.preventDefault();
    handleAdd();
  }
};
</script>

<template>
  <div class="jse-stack" data-jse-role="default-enum-input">
    <div class="jse-row-gap">
      <template v-if="values.length > 0">
        <JseChip
          v-for="(val, idx) in values"
          :key="`enum-${idx}-${String(val)}`"
          :label="String(val)"
          :removable="!readOnly"
          @remove="handleRemove(idx)"
        />
      </template>
      <span v-else class="jse-muted" style="font-style: italic;">
        {{ t.enumAllowedValuesNone }}
      </span>
    </div>

    <div v-if="!readOnly" class="jse-row-gap" style="flex-wrap: nowrap;">
      <JseInput
        v-model="draft"
        :type="valueType === 'number' || valueType === 'integer' ? 'number' : 'text'"
        :placeholder="t.enumAllowedValuesAddPlaceholder"
        data-jse-role="default-enum-text"
        @keydown="handleKeydown"
      />
      <JseButton
        type="button"
        variant="secondary"
        size="sm"
        data-jse-role="default-enum-add"
        @click="handleAdd"
      >
        {{ t.enumAllowedValuesAddLabel }}
      </JseButton>
    </div>
  </div>
</template>
