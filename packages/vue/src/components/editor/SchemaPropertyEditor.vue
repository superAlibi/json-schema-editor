<script setup lang="ts">
import {
  asObjectSchema,
  convertFieldType,
  deriveEditorFieldType,
  type EditorFieldType,
  getSchemaDescription,
  type JSONSchema,
  type ObjectJSONSchema,
  type ValidationTreeNode,
  validateFieldName,
} from "@jse/core";
import { ChevronDown, ChevronRight, Trash2 } from "lucide-vue-next";
import { computed, ref, watch } from "vue";
import { resolvePathUiSchema, useEditorComponents } from "../../composables/useEditorComponents.ts";
import { useSchemaStore } from "../../composables/useSchemaStore.ts";
import { mergeThemeClass, useThemeClasses } from "../../composables/useThemeClasses.ts";
import { useTranslation } from "../../composables/useTranslation.ts";
import KeyInputField from "../fallbacks/KeyInputField.vue";
import TypeSelectField from "../fallbacks/TypeSelectField.vue";
import JseBadge from "../primitives/JseBadge.vue";
import JseButton from "../primitives/JseButton.vue";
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
const registry = useEditorComponents();
const theme = useThemeClasses();

const expanded = ref(false);
const isEditingName = ref(false);
const isEditingDesc = ref(false);
const tempName = ref(props.name);
const tempDesc = ref(getSchemaDescription(props.schema));
const renameError = ref("");

watch(
  () => props.name,
  (val) => {
    tempName.value = val;
  },
);

watch(
  () => getSchemaDescription(props.schema),
  (val) => {
    tempDesc.value = val;
  },
);

const currentPath = computed(() => [...props.path, props.name]);

const pathUiSchema = computed(() => resolvePathUiSchema(registry.value, currentPath.value));
const effectiveReadOnly = computed(() =>
  Boolean(props.readOnly || pathUiSchema.value["ui:readonly"]),
);
const uiClassNames = computed(() => pathUiSchema.value["ui:classNames"]);

const siblingKeys = computed(() =>
  store.getExistingKeys(props.path).filter((key) => key !== props.name),
);

const fieldType = computed<EditorFieldType>(() =>
  deriveEditorFieldType(props.schema, registry.value.enableOneOfType),
);

const description = computed(() => getSchemaDescription(props.schema));

const errorCount = computed(() => props.validationNode?.cumulativeChildrenErrors ?? 0);

const startEditingName = () => {
  if (effectiveReadOnly.value) return;
  tempName.value = props.name;
  renameError.value = "";
  isEditingName.value = true;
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

const handleDescSubmit = () => {
  const trimmed = tempDesc.value.trim();
  const base = asObjectSchema(props.schema);
  const next: ObjectJSONSchema = { ...base };
  if (trimmed) {
    next.description = trimmed;
  } else {
    delete next.description;
  }
  store.updateProperty(props.path, props.name, next);
  isEditingDesc.value = false;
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

const handleSchemaChange = (updatedSchema: ObjectJSONSchema) => {
  store.updateProperty(props.path, props.name, updatedSchema);
};
</script>

<template>
  <div
    :class="
      mergeThemeClass(
        'jse-property-card',
        expanded ? theme.rowExpanded : undefined,
        mergeThemeClass(theme.row ?? '', uiClassNames),
      )
    "
    :style="{ marginLeft: depth > 0 ? '0.25rem' : '0' }"
    :data-jse-property="name"
  >
    <div :class="mergeThemeClass('jse-property-row', theme.row)">
      <button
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

      <div class="jse-property-main">
        <div class="jse-row-gap">
          <div v-if="!effectiveReadOnly && isEditingName" style="min-width: 10rem;">
            <KeyInputField
              :model-value="tempName"
              :path="currentPath"
              mode="rename"
              :existing-keys="siblingKeys"
              :placeholder="t.fieldNamePlaceholder"
              :on-update="handleRenameUpdate"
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

          <JseBadge v-if="required" variant="danger">
            {{ t.propertyRequired }}
          </JseBadge>
        </div>

        <div v-if="!effectiveReadOnly && isEditingDesc" style="margin-top: 0.2rem;">
          <JseInput
            v-model="tempDesc"
            :placeholder="t.propertyDescriptionPlaceholder"
            @blur="handleDescSubmit"
            @keydown.enter.prevent="handleDescSubmit"
            @keydown.esc.prevent="isEditingDesc = false"
          />
        </div>
        <button
          v-else-if="description || !effectiveReadOnly"
          type="button"
          class="jse-property-desc"
          :disabled="effectiveReadOnly"
          @click="!effectiveReadOnly && (isEditingDesc = true)"
        >
          {{ description || t.propertyDescriptionButton }}
        </button>
      </div>

      <div class="jse-property-actions">
        <JseBadge v-if="errorCount > 0" variant="danger">
          {{ errorCount }}
        </JseBadge>

        <TypeSelectField
          :read-only="effectiveReadOnly"
          :path="currentPath"
          :model-value="fieldType"
          @update:model-value="handleTypeChange"
        />

        <button
          v-if="!effectiveReadOnly"
          type="button"
          class="jse-btn jse-btn-ghost jse-btn-sm"
          :title="required ? t.propertyRequired : t.propertyOptional"
          data-jse-required-toggle
          @click="handleRequiredToggle"
        >
          {{ required ? t.propertyRequired : t.propertyOptional }}
        </button>

        <JseButton
          v-if="!effectiveReadOnly"
          type="button"
          variant="danger"
          size="icon"
          :aria-label="t.propertyDelete"
          data-jse-delete-property
          @click="handleDelete"
        >
          <Trash2 :size="14" aria-hidden="true" />
        </JseButton>
      </div>
    </div>

    <div v-if="expanded" class="jse-property-body">
      <TypeEditor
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
