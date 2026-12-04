<script setup lang="ts">
import type { KeyInputContext } from "@jse/ui-schema";
import { computed, ref } from "vue";

const CATALOG_GROUPS: Record<string, Array<{ key: string; label: string }>> = {
  user: [
    { key: "userId", label: "userId (User ID)" },
    { key: "email", label: "email (Email Address)" },
    { key: "role", label: "role (Access Role)" },
    { key: "displayName", label: "displayName (Full Name)" },
  ],
  commerce: [
    { key: "orderId", label: "orderId (Order ID)" },
    { key: "currency", label: "currency (ISO Currency)" },
    { key: "amount", label: "amount (Total Amount)" },
    { key: "orderStatus", label: "orderStatus (Lifecycle)" },
  ],
  geo: [
    { key: "country", label: "country (ISO Country)" },
    { key: "region", label: "region (State / Province)" },
    { key: "timezone", label: "timezone (IANA TZ)" },
    { key: "postalCode", label: "postalCode (ZIP / Postcode)" },
  ],
};

// Runtime props declared alongside KeyInputContext so createVueRuntimePropsExtractor()
// can also demonstrate automatic runtime extraction + explicit merge in the playground.
const props = defineProps<
  KeyInputContext & {
    prefix?: string;
    catalogGroup?: string;
    allowCustom?: boolean;
  }
>();

const effectivePrefix = computed(() =>
  typeof props.uiOptions?.prefix === "string" ? props.uiOptions.prefix : (props.prefix ?? ""),
);
const effectiveGroup = computed(() =>
  typeof props.uiOptions?.catalogGroup === "string"
    ? props.uiOptions.catalogGroup
    : (props.catalogGroup ?? "user"),
);
const effectiveAllowCustom = computed(() =>
  typeof props.uiOptions?.allowCustom === "boolean"
    ? props.uiOptions.allowCustom
    : (props.allowCustom ?? true),
);

const useCustomMode = ref(false);

const catalogItems = computed(() => {
  const group = CATALOG_GROUPS[effectiveGroup.value] ?? Object.values(CATALOG_GROUPS).flat();
  return group.map((item) => ({
    key: `${effectivePrefix.value}${item.key}`,
    label: `${effectivePrefix.value}${item.label}`,
  }));
});

const handleSelect = (event: Event) => {
  const value = (event.target as HTMLSelectElement).value;
  if (value === "__custom__") {
    useCustomMode.value = true;
    return;
  }
  props.onUpdate(value);
};

const handleInput = (event: Event) => {
  props.onUpdate((event.target as HTMLInputElement).value);
};

const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === "Enter") {
    event.preventDefault();
    props.onCommit?.();
  } else if (event.key === "Escape") {
    event.preventDefault();
    props.onCancel?.();
  }
};
</script>

<template>
  <div class="flex items-center gap-1.5 w-full">
    <input
      v-if="useCustomMode"
      type="text"
      class="jse-input"
      :value="modelValue"
      :disabled="disabled"
      :placeholder="placeholder ?? 'Custom property key'"
      @input="handleInput"
      @keydown="handleKeyDown"
    />
    <select
      v-else
      class="jse-select"
      :value="catalogItems.some((c) => c.key === modelValue) ? modelValue : ''"
      :disabled="disabled"
      @change="handleSelect"
      @keydown="handleKeyDown"
    >
      <option value="" disabled>
        Pick [{{ effectiveGroup }}] key{{ effectivePrefix ? ` (${effectivePrefix}*)` : "" }}...
      </option>
      <option v-for="item in catalogItems" :key="item.key" :value="item.key">
        {{ item.label }}
      </option>
      <option v-if="effectiveAllowCustom" value="__custom__">Custom key...</option>
    </select>

    <button
      v-if="useCustomMode"
      type="button"
      class="jse-btn jse-btn-ghost jse-btn-sm shrink-0"
      @click="useCustomMode = false"
    >
      Catalog
    </button>
  </div>
</template>
