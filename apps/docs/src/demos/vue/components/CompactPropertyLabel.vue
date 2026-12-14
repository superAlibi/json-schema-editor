<script setup lang="ts">
import type { PropertyLabelContext } from "@jse-editor/ui-schema";
import { ref } from "vue";

/**
 * Host-owned `label` slot: replaces key/title/type/required/delete in one block.
 * Child slots are not dispatched while this wins.
 */
const props = defineProps<PropertyLabelContext>();

const draftKey = ref(props.name);
const editing = ref(false);

const startEdit = () => {
  if (props.readOnly) return;
  draftKey.value = props.name;
  editing.value = true;
};

const commit = () => {
  const ok = props.onRename(draftKey.value);
  if (ok !== false) editing.value = false;
};

const cancel = () => {
  draftKey.value = props.name;
  editing.value = false;
};
</script>

<template>
  <div
    class="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50/70 px-2 py-1 dark:border-amber-800 dark:bg-amber-950/40"
    data-compact-property-label
  >
    <div class="flex min-w-0 items-center gap-2">
      <button
        v-if="canExpand"
        type="button"
        class="jse-btn jse-btn-ghost jse-btn-icon"
        :aria-expanded="expanded"
        data-jse-expand-toggle
        data-compact-label-expand
        @click="onToggleExpand()"
      >
        {{ expanded ? "▾" : "▸" }}
      </button>
      <input
        v-if="editing"
        v-model="draftKey"
        class="jse-input max-w-[10rem] text-sm font-semibold"
        data-compact-label-key
        @keydown.enter.prevent="commit"
        @keydown.escape.prevent="cancel"
        @blur="commit"
      />
      <button
        v-else
        type="button"
        class="truncate text-sm font-semibold text-amber-950 dark:text-amber-100"
        :disabled="readOnly"
        data-compact-label-name
        @click="startEdit"
      >
        {{ name }}
      </button>
      <span v-if="title" class="truncate text-xs text-amber-800/80 dark:text-amber-200/80">
        {{ title }}
      </span>
      <span
        v-if="errorCount"
        class="rounded bg-red-600 px-1.5 text-[10px] font-medium text-white"
      >
        {{ errorCount }}
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-1">
      <select
        class="jse-select w-auto text-xs"
        :value="fieldType"
        :disabled="readOnly"
        data-compact-label-type
        @change="onTypeChange(($event.target as HTMLSelectElement).value as typeof fieldType)"
      >
        <option v-for="opt in typeOptions" :key="opt" :value="opt">{{ opt }}</option>
      </select>
      <button
        v-if="!readOnly"
        type="button"
        class="jse-btn jse-btn-sm"
        :class="required ? 'jse-btn-primary' : 'jse-btn-secondary'"
        data-compact-label-required
        @click="onRequiredToggle()"
      >
        {{ required ? "req" : "opt" }}
      </button>
      <button
        v-if="!readOnly"
        type="button"
        class="jse-btn jse-btn-sm jse-btn-secondary"
        data-compact-label-delete
        @click="onDelete()"
      >
        ×
      </button>
    </div>
  </div>
</template>
