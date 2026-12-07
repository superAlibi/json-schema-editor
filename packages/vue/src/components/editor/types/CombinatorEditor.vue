<script setup lang="ts">
import {
  type CombinatorKind,
  convertFieldType,
  DEFAULT_COMBINATOR_SCHEMAS,
  deriveEditorFieldType,
  type EditorFieldType,
  getCombinatorBranches,
  getSchemaDescription,
  isBooleanSchema,
  type JSONSchema,
  type ObjectJSONSchema,
  setCombinatorBranches,
  type ValidationTreeNode,
} from "@jse/core";
import { ChevronDown, ChevronRight, CirclePlus, X } from "lucide-vue-next";
import { computed, ref } from "vue";
import { useEditorComponents } from "../../../composables/useEditorComponents.ts";
import { useTranslation } from "../../../composables/useTranslation.ts";
import JseButton from "../../primitives/JseButton.vue";
import JseInput from "../../primitives/JseInput.vue";
import TypeDropdown from "../TypeDropdown.vue";
import TypeEditor from "../TypeEditor.vue";

const props = withDefaults(
  defineProps<{
    schema: JSONSchema;
    path: string[];
    combinator: CombinatorKind;
    readOnly?: boolean;
    validationNode?: ValidationTreeNode;
    depth?: number;
  }>(),
  { readOnly: false, depth: 0 },
);

const emit = defineEmits<{
  change: [schema: ObjectJSONSchema];
}>();

const t = useTranslation();
const registry = useEditorComponents();

const strings = computed(() => {
  switch (props.combinator) {
    case "anyOf":
      return {
        description: t.value.anyOfDescription,
        addButton: t.value.anyOfAddOption,
        removeButton: t.value.anyOfRemoveOption,
        itemLabel: t.value.anyOfOptionLabel,
        noItems: t.value.anyOfNoOptions,
      };
    case "oneOf":
      return {
        description: t.value.oneOfDescription,
        addButton: t.value.oneOfAddOption,
        removeButton: t.value.oneOfRemoveOption,
        itemLabel: t.value.oneOfOptionLabel,
        noItems: t.value.oneOfNoOptions,
      };
    case "allOf":
      return {
        description: t.value.allOfDescription,
        addButton: t.value.allOfAddSchema,
        removeButton: t.value.allOfRemoveSchema,
        itemLabel: t.value.allOfSchemaLabel,
        noItems: t.value.allOfNoSchemas,
      };
  }
});

const branches = computed(() => getCombinatorBranches(props.schema, props.combinator));
const expandedIndex = ref<number | null>(null);
const descFocusIndex = ref<number | null>(null);

const commitBranches = (next: JSONSchema[]) => {
  emit("change", setCombinatorBranches(props.schema, props.combinator, next));
};

const handleAdd = () => {
  const next = [...branches.value, { type: "string" as const }];
  commitBranches(next);
  expandedIndex.value = next.length - 1;
};

const handleRemove = (index: number) => {
  commitBranches(branches.value.filter((_, i) => i !== index));
  if (expandedIndex.value === index) expandedIndex.value = null;
};

const handleBranchTypeChange = (index: number, newType: EditorFieldType) => {
  const current = branches.value[index];
  const description = getSchemaDescription(current);
  let updated = convertFieldType(current, newType);
  if (description) updated = { ...updated, description };
  if (newType === "oneOf" || newType === "anyOf" || newType === "allOf") {
    updated = {
      ...DEFAULT_COMBINATOR_SCHEMAS[newType],
      ...(description ? { description } : {}),
    };
  }
  const next = [...branches.value];
  next[index] = updated;
  commitBranches(next);
};

const handleBranchDescriptionChange = (index: number, value: string) => {
  const opt = branches.value[index];
  const description = value.trim() === "" ? undefined : value.trim();
  let updated: JSONSchema;
  if (isBooleanSchema(opt)) {
    updated = description !== undefined ? { description } : opt;
  } else {
    const base = { ...(opt as ObjectJSONSchema) };
    if (description !== undefined) base.description = description;
    else delete base.description;
    updated = base;
  }
  const next = [...branches.value];
  next[index] = updated;
  commitBranches(next);
};

const handleBranchSchemaChange = (index: number, updated: ObjectJSONSchema) => {
  const next = [...branches.value];
  next[index] = updated;
  commitBranches(next);
};

const branchType = (branch: JSONSchema): EditorFieldType =>
  deriveEditorFieldType(branch, registry.value.enableEnumType);

const childPath = (index: number) => [...props.path, `${props.combinator}:${index}`];
</script>

<template>
  <div class="jse-stack" :data-jse-editor="combinator">
    <p class="jse-muted" style="font-style: italic; margin: 0;">
      {{ strings.description }}
    </p>

    <div v-if="branches.length === 0" class="jse-muted" style="font-style: italic;">
      {{ strings.noItems }}
    </div>

    <div v-else class="jse-stack">
      <div
        v-for="(branch, index) in branches"
        :key="`${combinator}-${index}`"
        class="jse-panel"
        style="padding: 0.5rem;"
      >
        <div class="jse-row-gap" style="align-items: center; flex-wrap: wrap;">
          <button
            type="button"
            class="jse-btn jse-btn-ghost jse-btn-sm"
            @click="expandedIndex = expandedIndex === index ? null : index"
          >
            <ChevronDown v-if="expandedIndex === index" :size="16" />
            <ChevronRight v-else :size="16" />
            <span class="jse-muted">{{ strings.itemLabel }} {{ index + 1 }}</span>
          </button>

          <template v-if="!readOnly">
            <JseInput
              v-if="descFocusIndex === index"
              :model-value="getSchemaDescription(branch)"
              :placeholder="t.propertyDescriptionPlaceholder"
              style="flex: 1; min-width: 10rem;"
              @update:model-value="handleBranchDescriptionChange(index, $event)"
              @blur="descFocusIndex = null"
            />
            <button
              v-else
              type="button"
              class="jse-muted"
              style="flex: 1; text-align: left; font-style: italic; font-size: 0.75rem;"
              @click="descFocusIndex = index"
            >
              {{ getSchemaDescription(branch) || t.propertyDescriptionButton }}
            </button>
          </template>
          <span
            v-else-if="getSchemaDescription(branch)"
            class="jse-muted"
            style="flex: 1; font-style: italic; font-size: 0.75rem;"
          >
            {{ getSchemaDescription(branch) }}
          </span>

          <TypeDropdown
            :model-value="branchType(branch)"
            :read-only="readOnly"
            @update:model-value="handleBranchTypeChange(index, $event)"
          />

          <JseButton
            v-if="!readOnly"
            type="button"
            variant="ghost"
            size="sm"
            :aria-label="strings.removeButton"
            @click="handleRemove(index)"
          >
            <X :size="14" />
          </JseButton>
        </div>

        <div v-if="expandedIndex === index" class="jse-stack" style="margin-top: 0.5rem;">
          <TypeEditor
            :schema="branch"
            :path="childPath(index)"
            :read-only="readOnly"
            :validation-node="validationNode?.children?.[`${combinator}:${index}`]"
            :depth="depth + 1"
            @change="handleBranchSchemaChange(index, $event)"
          />
        </div>
      </div>
    </div>

    <JseButton v-if="!readOnly" type="button" variant="secondary" size="sm" @click="handleAdd">
      <CirclePlus :size="14" />
      {{ strings.addButton }}
    </JseButton>
  </div>
</template>
