<script setup lang="ts">
import {
  asObjectSchema,
  getSchemaDescription,
  getSchemaTitle,
  type JSONSchema,
  type ObjectJSONSchema,
} from "@jse-editor/core";
import type { KeyInputMetaPatch } from "@jse-editor/ui-schema";
import { computed, ref, useId, watch } from "vue";
import { shouldHidePropertyMeta, useEditorRenderers } from "../../composables/useEditorRenderers.ts";
import { useSchemaStore } from "../../composables/useSchemaStore.ts";
import { useTranslation } from "../../composables/useTranslation.ts";
import TitleInputField from "../fallbacks/TitleInputField.vue";

const props = withDefaults(
  defineProps<{
    schema: JSONSchema;
    readOnly?: boolean;
  }>(),
  { readOnly: false },
);

const store = useSchemaStore();
const t = useTranslation();
const registry = useEditorRenderers();

const isEditingTitle = ref(false);
const tempTitle = ref(getSchemaTitle(props.schema));
const tempDescription = ref(getSchemaDescription(props.schema));
const descriptionId = useId();
const rootPath = [] as string[];

const effectiveReadOnly = computed(() => Boolean(props.readOnly));
const hideMeta = computed(() => shouldHidePropertyMeta(registry.value, rootPath, props.schema));

const title = computed(() => getSchemaTitle(props.schema));
const description = computed(() => getSchemaDescription(props.schema));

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

const startEditingTitle = () => {
  if (effectiveReadOnly.value || hideMeta.value) return;
  tempTitle.value = getSchemaTitle(props.schema);
  isEditingTitle.value = true;
};

const handleTitleUpdate = (val: string) => {
  tempTitle.value = val;
};

const cancelTitleEdit = () => {
  tempTitle.value = getSchemaTitle(props.schema);
  isEditingTitle.value = false;
};

const patchRootMeta = (meta: KeyInputMetaPatch) => {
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

  store.replaceSchema(next);
};

const handleTitleSubmit = () => {
  patchRootMeta({ title: tempTitle.value });
  isEditingTitle.value = false;
};

const handleDescriptionUpdate = (val: string) => {
  tempDescription.value = val;
};

const commitDescription = () => {
  if (tempDescription.value === getSchemaDescription(props.schema)) return;
  patchRootMeta({ description: tempDescription.value });
};

const show = computed(
  () => !hideMeta.value && (!effectiveReadOnly.value || Boolean(title.value || description.value)),
);
</script>

<template>
  <div v-if="show" class="jse-stack jse-root-meta" data-jse-root-meta>
    <div class="jse-field">
      <label class="jse-label">{{ t.fieldTitle }}</label>
      <div v-if="!effectiveReadOnly && isEditingTitle" class="jse-property-title-edit">
        <TitleInputField
          :model-value="tempTitle"
          :path="rootPath"
          :schema="schema"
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
        data-jse-root-title
        @click="startEditingTitle"
      >
        {{ title }}
      </button>
      <button
        v-else-if="!effectiveReadOnly"
        type="button"
        class="jse-property-title jse-property-title-empty"
        data-jse-root-title
        @click="startEditingTitle"
      >
        {{ t.propertyTitleButton }}
      </button>
      <p v-else class="jse-muted" style="margin: 0;">{{ title }}</p>
    </div>

    <div
      v-if="!effectiveReadOnly || description"
      class="jse-field"
      data-jse-root-description
    >
      <label class="jse-label" :for="descriptionId">{{ t.fieldDescription }}</label>
      <input
        v-if="!effectiveReadOnly"
        :id="descriptionId"
        class="jse-input"
        type="text"
        :value="tempDescription"
        :placeholder="t.propertyDescriptionPlaceholder"
        data-jse-root-description-input
        @input="handleDescriptionUpdate(($event.target as HTMLInputElement).value)"
        @blur="commitDescription"
        @keydown.enter.prevent="commitDescription"
      />
      <p v-else class="jse-muted" style="margin: 0; white-space: pre-wrap;">
        {{ description }}
      </p>
    </div>
  </div>
</template>
