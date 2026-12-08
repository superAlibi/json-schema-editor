<script setup lang="ts">
import { type EditorFieldType, type NewField, validateFieldName } from "@jse/core";
import type { KeyInputMetaPatch } from "@jse/ui-schema";
import { HelpCircle, Plus } from "lucide-vue-next";
import { computed, ref, useId } from "vue";
import {
  shouldHidePropertyMeta,
  useEditorComponents,
} from "../../composables/useEditorComponents.ts";
import { useSchemaStore } from "../../composables/useSchemaStore.ts";
import { mergeThemeClass, useThemeClasses } from "../../composables/useThemeClasses.ts";
import { useTranslation } from "../../composables/useTranslation.ts";
import KeyInputField from "../fallbacks/KeyInputField.vue";
import TitleInputField from "../fallbacks/TitleInputField.vue";
import JseButton from "../primitives/JseButton.vue";
import JseDialog from "../primitives/JseDialog.vue";
import JseInput from "../primitives/JseInput.vue";
import JseSwitch from "../primitives/JseSwitch.vue";
import SchemaTypeSelector from "./SchemaTypeSelector.vue";

const props = withDefaults(
  defineProps<{
    path: string[];
    variant?: "primary" | "secondary";
  }>(),
  { variant: "primary" },
);

const store = useSchemaStore();
const t = useTranslation();
const theme = useThemeClasses();
const registry = useEditorComponents();

const dialogVisible = ref(false);
const fieldName = ref("");
const fieldType = ref<EditorFieldType>("string");
const fieldTitle = ref("");
const fieldDescription = ref("");
const fieldRequired = ref(false);
const errorMessage = ref("");

const fieldNameId = useId();
const fieldTitleId = useId();
const fieldDescriptionId = useId();
const fieldRequiredId = useId();

const existingKeys = computed(() => store.getExistingKeys(props.path));
const hidePropertyMeta = computed(() => shouldHidePropertyMeta(registry.value, props.path));

const openDialog = () => {
  fieldName.value = "";
  fieldType.value = "string";
  fieldTitle.value = "";
  fieldDescription.value = "";
  fieldRequired.value = false;
  errorMessage.value = "";
  dialogVisible.value = true;
};

const closeDialog = () => {
  dialogVisible.value = false;
  errorMessage.value = "";
};

const handleKeyUpdate = (val: string) => {
  fieldName.value = val;
  if (errorMessage.value) errorMessage.value = "";
};

const handleTitleUpdate = (val: string) => {
  fieldTitle.value = val;
};

const handleDescriptionUpdate = (val: string) => {
  fieldDescription.value = val;
};

const handleMetaUpdate = (meta: KeyInputMetaPatch) => {
  if (meta.title !== undefined) fieldTitle.value = meta.title;
  if (meta.description !== undefined) fieldDescription.value = meta.description;
};

const handleSubmit = () => {
  const trimmed = fieldName.value.trim();
  if (!validateFieldName(trimmed)) {
    errorMessage.value = t.value.fieldNameLabel;
    return;
  }
  if (existingKeys.value.includes(trimmed)) {
    errorMessage.value = t.value.fieldNameDuplicateError;
    return;
  }

  const newField: NewField = {
    name: trimmed,
    type: fieldType.value,
    title: fieldTitle.value.trim() || undefined,
    description: fieldDescription.value.trim() || undefined,
    required: fieldRequired.value,
  };

  const added = store.addProperty(props.path, newField);
  if (!added) {
    errorMessage.value = t.value.fieldNameDuplicateError;
    return;
  }
  closeDialog();
};
</script>

<template>
  <JseButton
    type="button"
    :variant="variant === 'primary' ? 'primary' : 'secondary'"
    size="sm"
    :class="mergeThemeClass('', variant === 'primary' ? theme.buttonPrimary : theme.button)"
    data-jse-add-field-trigger
    @click="openDialog"
  >
    <Plus :size="14" aria-hidden="true" />
    <span>{{ t.fieldAddNewButton }}</span>
  </JseButton>

  <JseDialog
    :visible="dialogVisible"
    :title="t.fieldAddNewLabel"
    :description="t.fieldAddNewDescription"
    @update:visible="(v) => (dialogVisible = v)"
  >
    <form class="jse-stack" @submit.prevent="handleSubmit">
      <div :class="hidePropertyMeta ? 'jse-field' : 'jse-grid-2'">
        <div class="jse-field">
          <label :for="fieldNameId" class="jse-label">
            {{ t.fieldNameLabel }}
            <span :title="t.fieldNameTooltip" style="display: inline-flex; vertical-align: middle;">
              <HelpCircle :size="12" aria-hidden="true" />
            </span>
          </label>
          <KeyInputField
            :model-value="fieldName"
            :path="path"
            mode="create"
            :existing-keys="existingKeys"
            :placeholder="t.fieldNamePlaceholder"
            :title="fieldTitle"
            :description="fieldDescription"
            :on-update="handleKeyUpdate"
            :on-update-meta="handleMetaUpdate"
            :on-commit="handleSubmit"
            :on-cancel="closeDialog"
          />
          <span v-if="errorMessage" class="jse-error">{{ errorMessage }}</span>
        </div>

        <template v-if="!hidePropertyMeta">
          <div class="jse-field">
            <label :for="fieldTitleId" class="jse-label">
              {{ t.fieldTitle }}
              <span
                :title="t.fieldTitleTooltip"
                style="display: inline-flex; vertical-align: middle;"
              >
                <HelpCircle :size="12" aria-hidden="true" />
              </span>
            </label>
            <TitleInputField
              :model-value="fieldTitle"
              :path="path"
              mode="create"
              :placeholder="t.fieldTitlePlaceholder"
              :on-update="handleTitleUpdate"
              :on-commit="handleSubmit"
              :on-cancel="closeDialog"
            />
          </div>
        </template>
      </div>

      <div v-if="!hidePropertyMeta" class="jse-field">
        <label :for="fieldDescriptionId" class="jse-label">
          {{ t.fieldDescription }}
          <span
            :title="t.fieldDescriptionTooltip"
            style="display: inline-flex; vertical-align: middle;"
          >
            <HelpCircle :size="12" aria-hidden="true" />
          </span>
        </label>
        <JseInput
          :id="fieldDescriptionId"
          :model-value="fieldDescription"
          :placeholder="t.fieldDescriptionPlaceholder"
          data-jse-add-field-description
          @update:model-value="handleDescriptionUpdate"
        />
      </div>

      <div class="jse-field">
        <span class="jse-label">{{ t.fieldType }}</span>
        <SchemaTypeSelector v-model="fieldType" />
      </div>

      <div class="jse-row-gap" style="justify-content: space-between; padding-top: 0.25rem;">
        <div class="jse-row-gap">
          <JseSwitch :id="fieldRequiredId" v-model="fieldRequired" />
          <label :for="fieldRequiredId" class="jse-label" style="cursor: pointer;">
            {{ t.fieldRequiredLabel }}
          </label>
        </div>
      </div>

      <div class="jse-dialog-footer">
        <JseButton type="button" variant="secondary" @click="closeDialog">
          {{ t.fieldAddNewCancel }}
        </JseButton>
        <JseButton type="submit" variant="primary" data-jse-add-field-confirm>
          {{ t.fieldAddNewConfirm }}
        </JseButton>
      </div>
    </form>
  </JseDialog>
</template>
