<script setup lang="ts">
import type { KeyInputContext } from "@jse/ui-schema";
import { computed, nextTick, onMounted, ref, watch } from "vue";

interface CatalogEntry {
  key: string;
  label: string;
  title: string;
  description: string;
}

const CATALOG_GROUPS: Record<string, CatalogEntry[]> = {
  user: [
    {
      key: "userId",
      label: "userId (User ID)",
      title: "User ID",
      description: "Unique user identifier",
    },
    {
      key: "email",
      label: "email (Email Address)",
      title: "Email Address",
      description: "Primary contact email",
    },
    {
      key: "role",
      label: "role (Access Role)",
      title: "Access Role",
      description: "Authorization role",
    },
    {
      key: "displayName",
      label: "displayName (Full Name)",
      title: "Full Name",
      description: "Human-readable display name",
    },
  ],
  commerce: [
    {
      key: "orderId",
      label: "orderId (Order ID)",
      title: "Order ID",
      description: "Commerce order identifier",
    },
    {
      key: "currency",
      label: "currency (ISO Currency)",
      title: "Currency",
      description: "ISO-4217 currency code",
    },
    {
      key: "amount",
      label: "amount (Total Amount)",
      title: "Total Amount",
      description: "Order total amount",
    },
    {
      key: "orderStatus",
      label: "orderStatus (Lifecycle)",
      title: "Order Status",
      description: "Order lifecycle state",
    },
  ],
  geo: [
    {
      key: "country",
      label: "country (ISO Country)",
      title: "Country",
      description: "ISO-3166 country code",
    },
    {
      key: "region",
      label: "region (State / Province)",
      title: "Region",
      description: "State or province",
    },
    {
      key: "timezone",
      label: "timezone (IANA TZ)",
      title: "Timezone",
      description: "IANA timezone id",
    },
    {
      key: "postalCode",
      label: "postalCode (ZIP / Postcode)",
      title: "Postal Code",
      description: "ZIP / postcode",
    },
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
/** Skip the select's unmount blur when switching into custom text input. */
const suppressNextBlurCommit = ref(false);
const selectEl = ref<HTMLSelectElement | null>(null);
const inputEl = ref<HTMLInputElement | null>(null);

const catalogItems = computed(() => {
  const group = CATALOG_GROUPS[effectiveGroup.value] ?? Object.values(CATALOG_GROUPS).flat();
  return group.map((item) => ({
    key: `${effectivePrefix.value}${item.key}`,
    label: `${effectivePrefix.value}${item.label}`,
    title: item.title,
    description: item.description,
  }));
});

const focusActiveControl = async () => {
  if (props.mode !== "rename") return;
  await nextTick();
  if (useCustomMode.value) {
    inputEl.value?.focus();
    inputEl.value?.select();
  } else {
    selectEl.value?.focus();
  }
};

onMounted(() => {
  void focusActiveControl();
});

watch(useCustomMode, () => {
  void focusActiveControl();
});

const applyCatalogSelection = (item: {
  key: string;
  title: string;
  description: string;
}) => {
  // Custom key widgets own title/description via onUpdateMeta when hidePropertyMeta is on.
  props.onUpdateMeta?.({
    title: item.title,
    description: item.description,
  });
  props.onUpdate(item.key);
  if (props.mode === "rename") {
    props.onCommit?.();
  }
};

const handleSelect = (event: Event) => {
  const value = (event.target as HTMLSelectElement).value;
  if (value === "__custom__") {
    suppressNextBlurCommit.value = true;
    useCustomMode.value = true;
    return;
  }
  const item = catalogItems.value.find((entry) => entry.key === value);
  if (!item) return;
  applyCatalogSelection(item);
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

const handleBlur = () => {
  if (suppressNextBlurCommit.value) {
    suppressNextBlurCommit.value = false;
    return;
  }
  // Align with DefaultKeyInput / ShadcnKeyInput: rename blur exits edit mode.
  if (props.mode === "rename") {
    props.onCommit?.();
  }
};
</script>

<template>
  <div class="flex items-center gap-1.5 w-full">
    <input
      v-if="useCustomMode"
      ref="inputEl"
      type="text"
      class="jse-input"
      :value="modelValue"
      :disabled="disabled"
      :placeholder="placeholder ?? 'Custom property key'"
      @input="handleInput"
      @keydown="handleKeyDown"
      @blur="handleBlur"
    />
    <select
      v-else
      ref="selectEl"
      class="jse-select"
      :value="catalogItems.some((c) => c.key === modelValue) ? modelValue : ''"
      :disabled="disabled"
      @change="handleSelect"
      @keydown="handleKeyDown"
      @blur="handleBlur"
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
      @mousedown.prevent
      @click="useCustomMode = false"
    >
      Catalog
    </button>
  </div>
</template>
