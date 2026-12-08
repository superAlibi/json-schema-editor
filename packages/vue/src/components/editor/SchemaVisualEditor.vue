<script setup lang="ts">
import {
  buildValidationTree,
  type EditorFieldType,
  isObjectSchema,
  type JSONSchema,
} from "@jse/core";
import {
  type EditorRegistry,
  type EditorThemeClasses,
  type EditorThemePreset,
  type EditorUiSchema,
  type KeyInputContext,
  mergeThemePresets,
  type OneOfInputContext,
  type TitleInputContext,
} from "@jse/ui-schema";
import { type Component, computed, onBeforeUnmount, type Slot, useSlots, watch } from "vue";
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
    registry?: EditorRegistry<Component>;
    editorUiSchema?: EditorUiSchema<Component>;
    theme?: EditorThemeClasses;
    themePreset?: EditorThemePreset<Component>;
    enableEnumType?: boolean;
    disabledFieldTypes?: EditorFieldType[];
    hidePropertyMeta?: boolean;
  }>(),
  {
    schema: undefined,
    readOnly: false,
    enableEnumType: undefined,
    disabledFieldTypes: undefined,
    hidePropertyMeta: undefined,
  },
);

const emit = defineEmits<{
  "update:schema": [schema: JSONSchema];
}>();

defineSlots<{
  "key-input"?: Slot<KeyInputContext>;
  "title-input"?: Slot<TitleInputContext>;
  "oneof-input"?: Slot<OneOfInputContext>;
}>();

const slots = useSlots();
const t = useTranslation();

const mergedPreset = computed(() =>
  mergeThemePresets<Component>(
    props.themePreset,
    props.theme ? { classes: props.theme } : undefined,
  ),
);

const resolvedHidePropertyMeta = computed(() => {
  if (props.hidePropertyMeta !== undefined) return props.hidePropertyMeta;
  if (props.components?.keyInput || slots["key-input"]) return true;
  return undefined;
});

if (
  props.components !== undefined ||
  props.registry !== undefined ||
  props.editorUiSchema !== undefined ||
  props.themePreset?.registry !== undefined ||
  props.enableEnumType !== undefined ||
  props.disabledFieldTypes !== undefined ||
  props.hidePropertyMeta !== undefined ||
  slots["key-input"] ||
  slots["title-input"] ||
  slots["oneof-input"]
) {
  provideEditorComponents(() => props.components, {
    registry: () => props.registry,
    themeRegistry: () => mergedPreset.value.registry,
    editorUiSchema: () => props.editorUiSchema,
    enableEnumType:
      props.enableEnumType !== undefined ? () => Boolean(props.enableEnumType) : undefined,
    disabledFieldTypes:
      props.disabledFieldTypes !== undefined ? () => props.disabledFieldTypes : undefined,
    hidePropertyMeta:
      resolvedHidePropertyMeta.value !== undefined
        ? () => Boolean(resolvedHidePropertyMeta.value)
        : undefined,
    keyInputSlot: () => slots["key-input"],
    titleInputSlot: () => slots["title-input"],
    oneOfInputSlot: () => slots["oneof-input"],
  });
}

const parentTheme = useThemeClasses();
const theme = computed<EditorThemeClasses>(() => ({
  ...parentTheme.value,
  ...(mergedPreset.value.classes ?? {}),
}));
if (props.theme !== undefined || props.themePreset?.classes !== undefined) {
  provideThemeClasses(() => theme.value);
}

const tokenStyle = computed(() => mergedPreset.value.tokens ?? {});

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
  <div :class="mergeThemeClass('jse-visual-panel', theme.panel)" :style="tokenStyle">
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
