<script setup lang="ts">
import {
  buildValidationTree,
  type EditorFieldType,
  getRootType,
  getSchemaDescription,
  getSchemaTitle,
  isObjectSchema,
  type JSONSchema,
  type ObjectJSONSchema,
  resolveRootTypeControl,
  type StringFormatsConfig,
} from "@jse-editor/core";
import {
  type EditorRendererEntry,
  type EditorThemeClasses,
  type EditorThemePreset,
  mergeThemePresets,
} from "@jse-editor/ui-schema";
import { Maximize2, Minimize2 } from "lucide-vue-next";
import { type Component, computed, inject } from "vue";
import { AddFieldButtonKey } from "../../chrome.ts";
import { provideEditorRenderers } from "../../composables/useEditorRenderers.ts";
import { providePropertyExpandState } from "../../composables/usePropertyExpand.ts";
import { useRootTypeControl } from "../../composables/useRootTypeControl.ts";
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
import TypeSelectField from "../fallbacks/TypeSelectField.vue";
import RootSchemaMeta from "./RootSchemaMeta.vue";
import SchemaFieldList from "./SchemaFieldList.vue";
import TypeEditor from "./TypeEditor.vue";

const props = withDefaults(
  defineProps<{
    schema?: JSONSchema;
    /** Controlled root schema type — see `JsonSchemaEditor` / ADR-0006. */
    rootType?: EditorFieldType;
    /**
     * Initial root `schema.title` seed. Applied once when the store is created;
     * the visual root meta panel remains editable afterward.
     */
    title?: string;
    /**
     * Initial root `schema.description` seed. Applied once when the store is created;
     * the visual root meta panel remains editable afterward.
     */
    description?: string;
    /**
     * Optional shell title shown in the visual toolbar (e.g. from `JsonSchemaEditor`).
     * Merges the former outer editor header into the left visual toolbar only.
     */
    shellTitle?: string;
    /** Show fullscreen toggle in the visual toolbar (driven by parent shell). */
    showFullscreenToggle?: boolean;
    /** Current fullscreen state for the shell toggle icon. */
    fullscreen?: boolean;
    readOnly?: boolean;
    /**
     * Lowest-rank built-in entries. Theme packs pass their set; nested under
     * `JsonSchemaEditor` the parent registry already has defaults.
     */
    defaultRenderers?: EditorRendererEntry<Component>[];
    renderers?: EditorRendererEntry<Component>[];
    theme?: EditorThemeClasses;
    themePreset?: EditorThemePreset<Component>;
    enableEnumType?: boolean;
    disabledFieldTypes?: EditorFieldType[];
    hidePropertyMeta?: boolean;
    /** See `JsonSchemaEditor` — string appends; array replaces built-ins. */
    stringFormats?: StringFormatsConfig;
  }>(),
  {
    schema: undefined,
    rootType: undefined,
    title: undefined,
    description: undefined,
    shellTitle: undefined,
    showFullscreenToggle: false,
    fullscreen: false,
    readOnly: false,
    defaultRenderers: () => [],
    enableEnumType: undefined,
    disabledFieldTypes: undefined,
    hidePropertyMeta: undefined,
    stringFormats: undefined,
  },
);

const emit = defineEmits<{
  "update:schema": [schema: JSONSchema];
  "update:rootType": [rootType: EditorFieldType];
  toggleFullscreen: [];
}>();

const t = useTranslation();
const AddFieldButton = inject(AddFieldButtonKey, null);

const mergedPreset = computed(() =>
  mergeThemePresets<Component>(
    props.themePreset,
    props.theme ? { classes: props.theme } : undefined,
  ),
);

// Always provide so standalone mounts get defaults; nested under JsonSchemaEditor
// merges onto the parent registry (defaults are not double-registered).
provideEditorRenderers({
  defaultRenderers: () => props.defaultRenderers,
  renderers: () => props.renderers,
  themePreset: () => mergedPreset.value,
  enableEnumType:
    props.enableEnumType !== undefined ? () => Boolean(props.enableEnumType) : undefined,
  disabledFieldTypes:
    props.disabledFieldTypes !== undefined ? () => props.disabledFieldTypes : undefined,
  hidePropertyMeta:
    props.hidePropertyMeta !== undefined ? () => props.hidePropertyMeta : undefined,
  stringFormats: props.stringFormats !== undefined ? () => props.stringFormats : undefined,
});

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
const initialSchema = (() => {
  const base = props.schema ?? { type: "object", properties: {} };
  return resolveRootTypeControl(base, props.rootType, {
    enableEnumType: props.enableEnumType ?? true,
    title: props.title,
    description: props.description,
  }).schema;
})();
const store = useStandalone ? createVueSchemaStore(initialSchema) : injectedStore;

// One expand-state map per visual editor tree (shared by property rows + host hooks).
providePropertyExpandState();

if (useStandalone) {
  provideSchemaStore(store);
  useRootTypeControl({
    store,
    schema: () => props.schema,
    rootType: () => props.rootType,
    enableEnumType: () => props.enableEnumType,
    emit,
  });
}

const enableEnumType = computed(() => props.enableEnumType ?? true);

const rootFieldType = computed(() => getRootType(store.schema.value, enableEnumType.value));

const isObjectRoot = computed(() => rootFieldType.value === "object");

const hasFields = computed(() => {
  const s = store.schema.value;
  return isObjectSchema(s) && s.properties !== undefined && Object.keys(s.properties).length > 0;
});

const validationTree = computed(() => buildValidationTree(store.schema.value, t.value));

const handleRootSchemaChange = (next: ObjectJSONSchema) => {
  // Preserve root identity owned by RootSchemaMeta while type panels mutate constraints.
  const currentTitle = getSchemaTitle(store.schema.value);
  const currentDescription = getSchemaDescription(store.schema.value);
  const merged: ObjectJSONSchema = { ...next };
  if (currentTitle) {
    merged.title = currentTitle;
  } else {
    delete merged.title;
  }
  if (currentDescription) {
    merged.description = currentDescription;
  } else {
    delete merged.description;
  }
  store.replaceSchema(merged);
};

const handleRootTypeChange = (nextType: EditorFieldType) => {
  store.setRootType(nextType, { enableEnumType: enableEnumType.value });
};
</script>

<template>
  <div :class="mergeThemeClass('jse-visual-panel', theme.panel)" :style="tokenStyle">
    <div :class="mergeThemeClass('jse-toolbar', theme.header)" data-jse-visual-toolbar>
      <div class="jse-row-gap">
        <span v-if="shellTitle" class="jse-title" data-jse-shell-title>{{ shellTitle }}</span>
        <span v-if="shellTitle && readOnly" class="jse-badge jse-badge-null">RO</span>
        <TypeSelectField
          :read-only="readOnly"
          :path="[]"
          :model-value="rootFieldType"
          :schema="store.schema.value"
          data-jse-root-type-select
          @update:model-value="handleRootTypeChange"
        />
        <span v-if="!readOnly && isObjectRoot && !hasFields" class="jse-muted">{{
          t.visualEditorNoFieldsHint2
        }}</span>
      </div>
      <div class="jse-row-gap">
        <component
          :is="AddFieldButton"
          v-if="AddFieldButton && !readOnly && isObjectRoot"
          :path="[]"
        />
        <button
          v-if="showFullscreenToggle"
          type="button"
          class="jse-btn jse-btn-ghost jse-btn-icon"
          :aria-label="t.schemaEditorToggleFullscreen"
          data-jse-fullscreen-toggle
          @click="emit('toggleFullscreen')"
        >
          <Minimize2 v-if="fullscreen" :size="15" aria-hidden="true" />
          <Maximize2 v-else :size="15" aria-hidden="true" />
        </button>
      </div>
    </div>

    <div class="jse-visual-body">
      <RootSchemaMeta :schema="store.schema.value" :read-only="readOnly" />
      <template v-if="isObjectRoot">
        <div v-if="!hasFields" class="jse-empty">
          <p class="jse-empty-title">{{ t.visualEditorNoFieldsHint1 }}</p>
          <p class="jse-empty-hint">{{ t.visualEditorNoFieldsHint2 }}</p>
          <component
            :is="AddFieldButton"
            v-if="AddFieldButton && !readOnly"
            :path="[]"
            variant="primary"
          />
        </div>
        <SchemaFieldList v-else :read-only="readOnly" :validation-node="validationTree" />
      </template>
      <div v-else data-jse-root-type-editor>
        <TypeEditor
          :read-only="readOnly"
          :schema="store.schema.value"
          :path="[]"
          :validation-node="validationTree"
          :depth="0"
          @change="handleRootSchemaChange"
        />
      </div>
    </div>
  </div>
</template>
