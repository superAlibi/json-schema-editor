<script setup lang="ts">
import { normalizeOneOfOptions, type OneOfOption, optionLabel } from "@jse/core";
import type { OneOfInputContext } from "@jse/ui-schema";
import { ref } from "vue";
import { useTranslation } from "../../composables/useTranslation.ts";
import JseButton from "../primitives/JseButton.vue";
import JseChip from "../primitives/JseChip.vue";
import JseInput from "../primitives/JseInput.vue";

const props = defineProps<OneOfInputContext>();

const t = useTranslation();
const draftValue = ref("");
const draftTitle = ref("");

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
  const parsed = parseDraft(draftValue.value);
  if (parsed === undefined) return;
  const option: OneOfOption = {
    const: parsed,
    title: draftTitle.value.trim() || String(parsed),
  };
  const next = normalizeOneOfOptions([...props.options, option], props.valueType);
  props.onUpdate(next);
  draftValue.value = "";
  draftTitle.value = "";
};

const handleRemove = (index: number) => {
  if (props.readOnly) return;
  const next = [...props.options];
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
  <div class="jse-stack" data-jse-role="default-oneof-input">
    <div class="jse-row-gap">
      <template v-if="options.length > 0">
        <JseChip
          v-for="(opt, idx) in options"
          :key="`oneof-${idx}-${String(opt.const)}`"
          :label="`${optionLabel(opt)}${optionLabel(opt) === String(opt.const) ? '' : ` (${String(opt.const)})`}`"
          :removable="!readOnly"
          @remove="handleRemove(idx)"
        />
      </template>
      <span v-else class="jse-muted" style="font-style: italic;">
        {{ t.oneOfAllowedValuesNone }}
      </span>
    </div>

    <div v-if="!readOnly" class="jse-stack">
      <div class="jse-row-gap" style="flex-wrap: nowrap;">
        <JseInput
          v-model="draftValue"
          :type="valueType === 'number' || valueType === 'integer' ? 'number' : 'text'"
          :placeholder="t.oneOfOptionValuePlaceholder"
          data-jse-role="default-oneof-value"
          @keydown="handleKeydown"
        />
        <JseInput
          v-model="draftTitle"
          type="text"
          :placeholder="t.oneOfOptionTitlePlaceholder"
          data-jse-role="default-oneof-title"
          @keydown="handleKeydown"
        />
        <JseButton
          type="button"
          variant="secondary"
          size="sm"
          data-jse-role="default-oneof-add"
          @click="handleAdd"
        >
          {{ t.oneOfAllowedValuesAddLabel }}
        </JseButton>
      </div>
    </div>
  </div>
</template>
