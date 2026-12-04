<script setup lang="ts">
import {
  buildValidationTree,
  type EditorThemeClasses,
  type EnumInputContext,
  isObjectSchema,
  type JSONSchema,
  type KeyInputContext,
} from "@jse/core";
import { computed, onBeforeUnmount, type Slot, useSlots, watch } from "vue";
import {
  type EditorComponents,
  provideEditorComponents,
} from "../../composables/useEditorComponents.ts";
import {
  createVueSchemaStore,
  provideSchemaStore,
  useOptionalSchemaStore,
} from "../../composables/useSchemaStore.ts";
import {
  mergeThemeClass,
  provideThemeClasses,
  useThemeClasses,
} from "../../composables/useThemeClasses.ts";
import { useTranslation } from "../../composables/useTranslation.ts";
import AddFieldButton from "./AddFieldButton.vue";
import SchemaFieldList from "./SchemaFieldList.vue";

const props = withDefaults(
  defineProps<{
    schema?: JSONSchema;
    readOnly?: boolean;
    components?: EditorComponents;
    theme?: EditorThemeClasses;
    enableEnumType?: boolean;
  }>(),
  {
    schema: undefined,
    readOnly: false,
    enableEnumType: undefined,
  },
);

const emit = defineEmits<{
  "update:schema": [schema: JSONSchema];
}>();

defineSlots<{
  "key-input"?: Slot<KeyInputContext>;
  "enum-input"?: Slot<EnumInputContext>;
}>();

const slots = useSlots();
const t = useTranslation();

// Merge with parent extension registry if overrides are supplied
if (
  props.components !== undefined ||
  props.enableEnumType !== undefined ||
  slots["key-input"] ||
  slots["enum-input"]
) {
  provideEditorComponents(() => props.components, {
    enableEnumType:
      props.enableEnumType !== undefined ? () => Boolean(props.enableEnumType) : undefined,
    keyInputSlot: () => slots["key-input"],
    enumInputSlot: () => slots["enum-input"],
  });
}

const parentTheme = useThemeClasses();
const theme = computed<EditorThemeClasses>(() =>
  props.theme ? { ...parentTheme.value, ...props.theme } : parentTheme.value,
);
if (props.theme !== undefined) {
  provideThemeClasses(() => theme.value);
}

// Support both injected store (inside JsonSchemaEditor) and standalone mode
const injectedStore = useOptionalSchemaStore();
const useStandalone = !injectedStore || props.schema !== undefined;
const store = useStandalone
  ? createVueSchemaStore(props.schema ?? { type: "object", properties: {} })
  : injectedStore;

if (useStandalone) {
  provideSchemaStore(store);

  let isUpdatingFromStore = false;
  let emitTimer: ReturnType<typeof setTimeout> | null = null;

  watch(
    () => props.schema,
    (next) => {
      if (isUpdatingFromStore || next === undefined) return;
      if (JSON.stringify(next) !== JSON.stringify(store.schema.value)) {
        store.replaceSchema(next);
      }
    },
    { deep: true },
  );

  watch(
    () => store.schema.value,
    (next) => {
      isUpdatingFromStore = true;
      emit("update:schema", next);
      if (emitTimer) clearTimeout(emitTimer);
      emitTimer = setTimeout(() => {
        isUpdatingFromStore = false;
      }, 0);
    },
  );

  onBeforeUnmount(() => {
    if (emitTimer) clearTimeout(emitTimer);
  });
}

const hasFields = computed(() => {
  const s = store.schema.value;
  return isObjectSchema(s) && s.properties !== undefined && Object.keys(s.properties).length > 0;
});

const validationTree = computed(() => buildValidationTree(store.schema.value, t.value));
</script>

<template>
  <div :class="mergeThemeClass('jse-visual-panel', theme.panel)">
    <div :class="mergeThemeClass('jse-toolbar', theme.header)">
      <div class="jse-row-gap">
        <span class="jse-title">{{ t.schemaEditorEditModeVisual }}</span>
        <span v-if="!readOnly" class="jse-muted">{{ t.visualEditorNoFieldsHint2 }}</span>
      </div>
      <AddFieldButton v-if="!readOnly" :path="[]" />
    </div>

    <div class="jse-visual-body">
      <div v-if="!hasFields" class="jse-empty">
        <p class="jse-empty-title">{{ t.visualEditorNoFieldsHint1 }}</p>
        <p class="jse-empty-hint">{{ t.visualEditorNoFieldsHint2 }}</p>
        <AddFieldButton v-if="!readOnly" :path="[]" variant="primary" />
      </div>
      <SchemaFieldList v-else :read-only="readOnly" :validation-node="validationTree" />
    </div>
  </div>
</template>
