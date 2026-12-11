<script setup lang="ts">
import {
  getSchemaProperties,
  isBooleanSchema,
  type JSONSchema,
  type ValidationTreeNode,
} from "@jse/core";
import { computed } from "vue";
import { useSchemaStore } from "../../../composables/useSchemaStore.ts";
import { useTranslation } from "../../../composables/useTranslation.ts";
import JseButton from "../../primitives/JseButton.vue";
import AddFieldButton from "../AddFieldButton.vue";
import SchemaPropertyEditor from "../SchemaPropertyEditor.vue";

const props = withDefaults(
  defineProps<{
    schema: JSONSchema;
    path: string[];
    readOnly?: boolean;
    validationNode?: ValidationTreeNode;
    depth?: number;
  }>(),
  { readOnly: false, depth: 0 },
);

/** Declared so nested native `change` events are not treated as schema updates. */
defineEmits<{
  change: [schema: JSONSchema];
}>();

const store = useSchemaStore();
const t = useTranslation();

const properties = computed(() => getSchemaProperties(props.schema));

const isAdditionalPropertiesForbidden = computed(() => {
  if (isBooleanSchema(props.schema)) return false;
  return props.schema.additionalProperties === false;
});

const handleAdditionalPropertiesToggle = () => {
  const current = store.getAtPath(props.path);
  if (!current || isBooleanSchema(current)) return;

  const plain = JSON.parse(JSON.stringify(current));
  const target =
    plain.type === "array" && plain.items && typeof plain.items === "object" ? plain.items : plain;

  if (target.additionalProperties !== false) {
    target.additionalProperties = false;
  } else {
    delete target.additionalProperties;
  }

  if (props.path.length > 0) {
    const parentPath = props.path.slice(0, -1);
    const propertyName = props.path[props.path.length - 1];
    store.updateProperty(parentPath, propertyName, plain);
  } else {
    store.replaceSchema(plain);
  }
};
</script>

<template>
  <div class="jse-stack">
    <div v-if="properties.length > 0">
      <SchemaPropertyEditor
        v-for="property in properties"
        :key="property.name"
        :read-only="readOnly"
        :path="path"
        :name="property.name"
        :schema="property.schema"
        :required="property.required"
        :validation-node="validationNode?.children[property.name]"
        :depth="depth"
      />
    </div>
    <div v-else class="jse-muted" style="font-style: italic; text-align: center; padding: 0.75rem;">
      {{ t.objectPropertiesNone }}
    </div>

    <div v-if="!readOnly" class="jse-row-gap">
      <AddFieldButton :path="path" variant="secondary" />
      <JseButton type="button" variant="secondary" size="sm" @click="handleAdditionalPropertiesToggle">
        {{
          isAdditionalPropertiesForbidden
            ? t.additionalPropertiesForbid
            : t.additionalPropertiesAllow
        }}
      </JseButton>
    </div>
  </div>
</template>
