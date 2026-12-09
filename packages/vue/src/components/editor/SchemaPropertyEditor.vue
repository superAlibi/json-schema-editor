<script setup lang="ts">
import {
  asObjectSchema,
  convertFieldType,
  deriveEditorFieldType,
  type EditorFieldType,
  getSchemaDescription,
  getSchemaTitle,
  type JSONSchema,
  listEditorFieldTypes,
  type ObjectJSONSchema,
  type ValidationTreeNode,
  validateFieldName,
} from "@jse/core";
import type { KeyInputMetaPatch, PropertyLabelContext } from "@jse/ui-schema";
import { ChevronDown, ChevronRight } from "lucide-vue-next";
import { computed, ref, useId, watch } from "vue";
import {
  canExpandPropertyBody,
  resolveLabelEntry,
  resolveTypePanelEntry,
  shouldHidePropertyMeta,
  useEditorRenderers,
} from "../../composables/useEditorRenderers.ts";
import { useSchemaStore } from "../../composables/useSchemaStore.ts";
import { mergeThemeClass, useThemeClasses } from "../../composables/useThemeClasses.ts";
import { useTranslation } from "../../composables/useTranslation.ts";
import DeleteButtonField from "../fallbacks/DeleteButtonField.vue";
import KeyInputField from "../fallbacks/KeyInputField.vue";
import RequiredToggleField from "../fallbacks/RequiredToggleField.vue";
import TitleInputField from "../fallbacks/TitleInputField.vue";
import TypeSelectField from "../fallbacks/TypeSelectField.vue";
import JseBadge from "../primitives/JseBadge.vue";
import JseInput from "../primitives/JseInput.vue";
import TypeEditor from "./TypeEditor.vue";

const props = withDefaults(
  defineProps<{
    path: string[];
    name: string;
    schema: JSONSchema;
    required?: boolean;
    readOnly?: boolean;
    validationNode?: ValidationTreeNode;
    depth?: number;
  }>(),
  { required: false, readOnly: false, depth: 0 },
);

const store = useSchemaStore();
const t = useTranslation();
const registry = useEditorRenderers();
const theme = useThemeClasses();

const expanded = ref(false);
const isEditingName = ref(false);
const isEditingTitle = ref(false);
const tempName = ref(props.name);
const tempTitle = ref(getSchemaTitle(props.schema));
const tempDescription = ref(getSchemaDescription(props.schema));
const renameError = ref("");
const descriptionId = useId();

watch(
  () => props.name,
  (val) => {
    tempName.value = val;
  },
);

watch(
  () => getSchemaTitle(props.schema),
  (val) => {
    tempTitle.value = val;
  },
);

watch(
  () => getSchemaDescription(props.schema),
  (val) => {
    tempDescription.value = val;
  },
);

const currentPath = computed(() => [...props.path, props.name]);

const effectiveReadOnly = computed(() => Boolean(props.readOnly));
const hidePropertyMeta = computed(() => shouldHidePropertyMeta(registry.value, currentPath.value));

const siblingKeys = computed(() =>
  store.getExistingKeys(props.path).filter((key) => key !== props.name),
);

const fieldType = computed<EditorFieldType>(() =>
  deriveEditorFieldType(props.schema, registry.value.enableEnumType),
);

const typePanelEntry = computed(() =>
  resolveTypePanelEntry(registry.value, {
    path: currentPath.value,
    schema: props.schema,
    fieldType: fieldType.value,
  }),
);

const labelEntry = computed(() =>
  resolveLabelEntry(registry.value, {
    path: currentPath.value,
    schema: props.schema,
    fieldType: fieldType.value,
  }),
);

const typeOptions = computed(() =>
  listEditorFieldTypes({
    enableEnumType: registry.value.enableEnumType,
    disabledFieldTypes: registry.value.disabledFieldTypes,
    includeNull: true,
  }),
);

const canExpand = computed(() =>
  canExpandPropertyBody(registry.value, {
    path: currentPath.value,
    schema: props.schema,
    fieldType: fieldType.value,
  }),
);

watch(canExpand, (ok) => {
  if (!ok) expanded.value = false;
});

const title = computed(() => getSchemaTitle(props.schema));
const description = computed(() => getSchemaDescription(props.schema));

const errorCount = computed(() => props.validationNode?.cumulativeChildrenErrors ?? 0);

const startEditingName = () => {
  if (effectiveReadOnly.value) return;
  tempName.value = props.name;
  renameError.value = "";
  isEditingName.value = true;
};

const startEditingTitle = () => {
  if (effectiveReadOnly.value || hidePropertyMeta.value) return;
  tempTitle.value = getSchemaTitle(props.schema);
  isEditingTitle.value = true;
};

const handleRenameUpdate = (val: string) => {
  tempName.value = val;
  if (renameError.value) renameError.value = "";
};

const cancelRename = () => {
  tempName.value = props.name;
  renameError.value = "";
  isEditingName.value = false;
};

const commitRename = () => {
  const trimmed = tempName.value.trim();
  if (!trimmed || trimmed === props.name) {
    cancelRename();
    return;
  }

  if (!validateFieldName(trimmed)) {
    renameError.value = t.value.fieldNameLabel;
    return;
  }
  if (siblingKeys.value.includes(trimmed)) {
    renameError.value = t.value.fieldNameDuplicateError;
    return;
  }

  const ok = store.renameProperty(props.path, props.name, trimmed);
  if (!ok) {
    renameError.value = t.value.fieldNameDuplicateError;
    return;
  }

  renameError.value = "";
  isEditingName.value = false;
};

const patchPropertyMeta = (meta: KeyInputMetaPatch) => {
  const base = asObjectSchema(props.schema);
  const next: ObjectJSONSchema = { ...base };

  if (meta.title !== undefined) {
    const trimmed = meta.title.trim();
    if (trimmed) next.title = trimmed;
    else delete next.title;
  }

  if (meta.description !== undefined) {
    const trimmed = meta.description.trim();
    if (trimmed) next.description = trimmed;
    else delete next.description;
  }

  store.updateProperty(props.path, props.name, next);
};

const handleTitleUpdate = (val: string) => {
  tempTitle.value = val;
};

const cancelTitleEdit = () => {
  tempTitle.value = getSchemaTitle(props.schema);
  isEditingTitle.value = false;
};

const handleTitleSubmit = () => {
  patchPropertyMeta({ title: tempTitle.value });
  isEditingTitle.value = false;
};

const handleDescriptionUpdate = (val: string) => {
  tempDescription.value = val;
};

const commitDescription = () => {
  if (tempDescription.value === getSchemaDescription(props.schema)) return;
  patchPropertyMeta({ description: tempDescription.value });
};

const handleTypeChange = (newType: EditorFieldType) => {
  const updated = convertFieldType(props.schema, newType);
  store.updateProperty(props.path, props.name, updated);
};

const handleRequiredToggle = () => {
  if (effectiveReadOnly.value) return;
  store.setPropertyRequired(props.path, props.name, !props.required);
};

const handleDelete = () => {
  if (effectiveReadOnly.value) return;
  store.deleteProperty(props.path, props.name);
};

/** Used by custom `label` renderers — returns false when rename is rejected. */
const handleLabelRename = (newKey: string): boolean => {
  const trimmed = newKey.trim();
  if (!trimmed || trimmed === props.name) return true;
  if (!validateFieldName(trimmed)) {
    renameError.value = t.value.fieldNameLabel;
    return false;
  }
  if (siblingKeys.value.includes(trimmed)) {
    renameError.value = t.value.fieldNameDuplicateError;
    return false;
  }
  const ok = store.renameProperty(props.path, props.name, trimmed);
  if (!ok) {
    renameError.value = t.value.fieldNameDuplicateError;
    return false;
  }
  renameError.value = "";
  return true;
};

const labelContext = computed<PropertyLabelContext>(() => ({
  name: props.name,
  title: title.value,
  description: description.value,
  path: currentPath.value,
  schema: props.schema,
  fieldType: fieldType.value,
  typeOptions: typeOptions.value,
  required: Boolean(props.required),
  existingKeys: siblingKeys.value,
  readOnly: effectiveReadOnly.value,
  errorCount: errorCount.value,
  uiOptions: labelEntry.value?.defaultOptions,
  onRename: handleLabelRename,
  onUpdateMeta: patchPropertyMeta,
  onTypeChange: handleTypeChange,
  onRequiredToggle: handleRequiredToggle,
  onDelete: handleDelete,
}));

const handleSchemaChange = (updatedSchema: ObjectJSONSchema) => {
  // Preserve identity meta from the property row while type editors mutate constraints.
  const currentTitle = getSchemaTitle(props.schema);
  const currentDescription = getSchemaDescription(props.schema);
  const next: ObjectJSONSchema = { ...updatedSchema };
  if (currentTitle) {
    next.title = currentTitle;
  } else {
    delete next.title;
  }
  if (currentDescription) {
    next.description = currentDescription;
  } else {
    delete next.description;
  }
  store.updateProperty(props.path, props.name, next);
};
</script>

<template>
  <div
    :class="
      mergeThemeClass(
        'jse-property-card',
        expanded ? theme.rowExpanded : undefined,
        mergeThemeClass(theme.row ?? ''),
      )
    "
    :style="{ marginLeft: depth > 0 ? '0.25rem' : '0' }"
    :data-jse-property="name"
  >
    <div :class="mergeThemeClass('jse-property-row', theme.row)">
      <button
        v-if="canExpand"
        type="button"
        class="jse-btn jse-btn-ghost jse-btn-icon"
        :aria-label="expanded ? t.collapse : t.expand"
        :aria-expanded="expanded"
        data-jse-expand-toggle
        @click="expanded = !expanded"
      >
        <ChevronDown v-if="expanded" :size="15" aria-hidden="true" />
        <ChevronRight v-else :size="15" aria-hidden="true" />
      </button>
      <span
        v-else
        class="jse-btn jse-btn-ghost jse-btn-icon"
        aria-hidden="true"
        data-jse-expand-spacer
        style="visibility: hidden; pointer-events: none;"
      >
        <ChevronRight :size="15" />
      </span>

      <!-- Custom label: whole-row chrome takeover; child slots suppressed. -->
      <component
        v-if="labelEntry"
        :is="labelEntry.renderer"
        v-bind="labelContext"
        data-jse-property-label
        :data-jse-renderer="labelEntry.name"
      />

      <template v-else>
        <div class="jse-property-main">
          <div class="jse-property-identity">
            <div v-if="!effectiveReadOnly && isEditingName" class="jse-property-key-edit">
              <KeyInputField
                :model-value="tempName"
                :path="currentPath"
                mode="rename"
                :existing-keys="siblingKeys"
                :placeholder="t.fieldNamePlaceholder"
                :title="title"
                :description="description"
                :on-update="handleRenameUpdate"
                :on-update-meta="patchPropertyMeta"
                :on-commit="commitRename"
                :on-cancel="cancelRename"
              />
              <div v-if="renameError" class="jse-error">{{ renameError }}</div>
            </div>
            <button
              v-else
              type="button"
              class="jse-property-name"
              :disabled="effectiveReadOnly"
              data-jse-property-name
              @click="startEditingName"
            >
              {{ name }}
            </button>

            <template v-if="!hidePropertyMeta">
              <div v-if="!effectiveReadOnly && isEditingTitle" class="jse-property-title-edit">
                <TitleInputField
                  :model-value="tempTitle"
                  :path="currentPath"
                  mode="edit"
                  :placeholder="t.propertyTitlePlaceholder"
                  :on-update="handleTitleUpdate"
                  :on-commit="handleTitleSubmit"
                  :on-cancel="cancelTitleEdit"
                />
              </div>
              <button
                v-else-if="title"
                type="button"
                class="jse-property-title"
                :disabled="effectiveReadOnly"
                data-jse-property-title
                @click="startEditingTitle"
              >
                {{ title }}
              </button>
              <button
                v-else-if="!effectiveReadOnly"
                type="button"
                class="jse-property-title jse-property-title-empty"
                data-jse-property-title
                @click="startEditingTitle"
              >
                {{ t.propertyTitleButton }}
              </button>
            </template>
          </div>
        </div>

        <div class="jse-property-actions">
          <JseBadge v-if="errorCount > 0" variant="danger">
            {{ errorCount }}
          </JseBadge>

          <TypeSelectField
            :read-only="effectiveReadOnly"
            :path="currentPath"
            :model-value="fieldType"
            :schema="schema"
            @update:model-value="handleTypeChange"
          />

          <RequiredToggleField
            :required="Boolean(required)"
            :path="currentPath"
            :read-only="effectiveReadOnly"
            :schema="schema"
            :on-toggle="handleRequiredToggle"
          />

          <DeleteButtonField
            :path="currentPath"
            :read-only="effectiveReadOnly"
            :schema="schema"
            :on-delete="handleDelete"
          />
        </div>
      </template>
    </div>

    <div v-if="expanded && canExpand" class="jse-property-body">
      <div
        v-if="!hidePropertyMeta && (!effectiveReadOnly || description)"
        class="jse-field"
        data-jse-property-description
      >
        <label class="jse-label" :for="descriptionId">{{ t.fieldDescription }}</label>
        <JseInput
          v-if="!effectiveReadOnly"
          :id="descriptionId"
          :model-value="tempDescription"
          :placeholder="t.propertyDescriptionPlaceholder"
          data-jse-property-description-input
          @update:model-value="handleDescriptionUpdate"
          @blur="commitDescription"
          @keydown.enter.prevent="commitDescription"
        />
        <p v-else class="jse-muted" style="margin: 0; white-space: pre-wrap;">
          {{ description }}
        </p>
      </div>

      <TypeEditor
        v-if="typePanelEntry"
        :read-only="effectiveReadOnly"
        :schema="schema"
        :path="currentPath"
        :validation-node="validationNode"
        :depth="depth + 1"
        @change="handleSchemaChange"
      />
    </div>
  </div>
</template>
