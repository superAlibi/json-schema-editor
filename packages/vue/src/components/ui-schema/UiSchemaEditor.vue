<script setup lang="ts">
import { isObjectSchema, type JSONSchema, type ObjectJSONSchema } from "@jse/core";
import {
  createUiSchemaStore,
  type EditorRendererEntry,
  type EditorUiSchema,
  type EditorUiSchemaNode,
  type RendererRegistry,
  resolveComponentPropsSchema,
} from "@jse/ui-schema";
import { type Component, computed, ref, watch } from "vue";
import JseButton from "../primitives/JseButton.vue";
import JseInput from "../primitives/JseInput.vue";
import JseNumberInput from "../primitives/JseNumberInput.vue";
import JseSelect from "../primitives/JseSelect.vue";
import JseSwitch from "../primitives/JseSwitch.vue";

const props = withDefaults(
  defineProps<{
    schema: JSONSchema;
    uiSchema: EditorUiSchema;
    rendererRegistry: RendererRegistry<Component>;
    registryVersion?: number;
  }>(),
  { registryVersion: 0 },
);

const emit = defineEmits<{
  "update:uiSchema": [uiSchema: EditorUiSchema];
}>();

const store = createUiSchemaStore(props.uiSchema);
const localUiSchema = ref<EditorUiSchema>(store.getSnapshot());
const selectedPathKey = ref<string>("(root)");

watch(
  () => props.uiSchema,
  (next) => {
    if (JSON.stringify(next) !== JSON.stringify(localUiSchema.value)) {
      store.replaceUiSchema(next);
      localUiSchema.value = store.getSnapshot();
    }
  },
  { deep: true },
);

store.subscribe((next) => {
  localUiSchema.value = next;
  emit("update:uiSchema", next);
});

const pathToKey = (path: string[]) => (path.length === 0 ? "(root)" : path.join("."));
const keyToPath = (key: string) => (key === "(root)" ? [] : key.split("."));

const availablePaths = computed<Array<{ key: string; path: string[]; label: string }>>(() => {
  const collected = new Map<string, string[]>();
  collected.set("(root)", []);
  collected.set("*", ["*"]);

  const walkSchema = (node: JSONSchema, prefix: string[]) => {
    if (!isObjectSchema(node)) return;
    if (node.properties) {
      for (const [propName, child] of Object.entries(node.properties)) {
        const nextPath = [...prefix, propName];
        collected.set(pathToKey(nextPath), nextPath);
        walkSchema(child, nextPath);
      }
    }
  };
  walkSchema(props.schema, []);

  for (const entry of store.getEntries()) {
    const key = pathToKey(entry.path);
    if (!collected.has(key)) collected.set(key, entry.path);
  }

  return Array.from(collected.entries()).map(([key, path]) => ({
    key,
    path,
    label: key === "(root)" ? "(root) — Global Defaults" : key === "*" ? "* — Wildcard" : key,
  }));
});

const activePath = computed(() => keyToPath(selectedPathKey.value));

const rawDirectives = computed<EditorUiSchemaNode>(() => {
  const match = store.getEntries().find((entry) => pathToKey(entry.path) === selectedPathKey.value);
  return match?.directives ?? {};
});

const availableRenderers = computed<EditorRendererEntry<Component>[]>(() => {
  void props.registryVersion;
  return props.rendererRegistry.list();
});

const activeRendererName = computed(() =>
  typeof rawDirectives.value["ui:renderer"] === "string"
    ? rawDirectives.value["ui:renderer"]
    : undefined,
);

const activeEntry = computed(() => {
  void props.registryVersion;
  return activeRendererName.value
    ? props.rendererRegistry.get(activeRendererName.value)
    : undefined;
});

const activePropsSchema = computed<ObjectJSONSchema | null>(() => {
  void props.registryVersion;
  if (!activeEntry.value) return null;
  return resolveComponentPropsSchema({
    name: activeEntry.value.name,
    propsSchema: activeEntry.value.propsSchema,
    component: activeEntry.value.renderer,
  }).schema;
});

const propsSchemaEntries = computed(() => {
  const schema = activePropsSchema.value;
  if (!schema?.properties) return [];
  const requiredSet = new Set(schema.required ?? []);
  return Object.entries(schema.properties)
    .filter(([, propSchema]) => isObjectSchema(propSchema))
    .map(([name, propSchema]) => ({
      name,
      schema: propSchema as ObjectJSONSchema,
      required: requiredSet.has(name),
    }));
});

const currentOptions = computed<Record<string, unknown>>(() => ({
  ...(activeEntry.value?.defaultOptions ?? {}),
  ...(rawDirectives.value["ui:options"] ?? {}),
}));

const optionValidation = computed(() => {
  void props.registryVersion;
  if (!activeRendererName.value) return null;
  return props.rendererRegistry.validateOptions(
    activeRendererName.value,
    rawDirectives.value["ui:options"],
  );
});

const updateDirective = <K extends keyof EditorUiSchemaNode>(
  key: K,
  value: EditorUiSchemaNode[K] | undefined,
) => {
  store.patchAtPath(activePath.value, { [key]: value || undefined });
};

const updateOption = (optionKey: string, value: unknown) => {
  const next = { ...(rawDirectives.value["ui:options"] ?? {}) };
  if (value === undefined || value === "") delete next[optionKey];
  else next[optionKey] = value;
  store.setOptionsAtPath(activePath.value, next);
};

const clearPathConfig = () => {
  store.removeAtPath(activePath.value);
};
</script>

<template>
  <div class="jse-root" data-jse-ui-schema-editor>
    <div class="jse-toolbar">
      <div class="jse-row-gap">
        <span class="jse-title">UI Definition Editor (EditorUiSchema)</span>
        <span class="jse-badge jse-badge-object">{{ availablePaths.length }} paths</span>
      </div>
      <JseButton type="button" variant="ghost" size="sm" @click="clearPathConfig">
        Clear path
      </JseButton>
    </div>

    <div class="jse-visual-body jse-stack">
      <div class="jse-field">
        <label class="jse-label">Target Schema Path</label>
        <JseSelect
          :model-value="selectedPathKey"
          :options="availablePaths.map((p) => ({ label: p.label, value: p.key }))"
          @update:model-value="selectedPathKey = $event"
        />
      </div>

      <div class="jse-grid-2">
        <div class="jse-field">
          <label class="jse-label">ui:renderer</label>
          <JseSelect
            :model-value="activeRendererName ?? ''"
            :options="[
              { label: '(tester dispatch)', value: '' },
              ...availableRenderers.map((entry) => ({
                label: entry.title ?? entry.name,
                value: entry.name,
              })),
            ]"
            @update:model-value="updateDirective('ui:renderer', $event || undefined)"
          />
        </div>

        <div class="jse-field">
          <label class="jse-label">ui:classNames</label>
          <JseInput
            :model-value="rawDirectives['ui:classNames'] ?? ''"
            placeholder="e.g. bg-indigo-50/40"
            @update:model-value="updateDirective('ui:classNames', $event || undefined)"
          />
        </div>
      </div>

      <div class="jse-row-gap">
        <JseSwitch
          :model-value="Boolean(rawDirectives['ui:readonly'])"
          @update:model-value="updateDirective('ui:readonly', $event || undefined)"
        />
        <span class="jse-label" style="font-weight: 400;">ui:readonly</span>
      </div>

      <div class="jse-row-gap">
        <JseSwitch
          :model-value="Boolean(rawDirectives['ui:hidePropertyMeta'])"
          @update:model-value="updateDirective('ui:hidePropertyMeta', $event || undefined)"
        />
        <span class="jse-label" style="font-weight: 400;">ui:hidePropertyMeta</span>
      </div>

      <div v-if="activeEntry && propsSchemaEntries.length > 0" class="jse-stack jse-section-divider">
        <div class="jse-row-gap" style="justify-content: space-between;">
          <span class="jse-title" style="font-size: 0.875rem;">
            ui:options for {{ activeEntry.title ?? activeEntry.name }}
          </span>
          <span
            v-if="optionValidation"
            class="jse-badge"
            :class="optionValidation.valid ? 'jse-badge-object' : 'jse-badge-danger'"
          >
            {{ optionValidation.valid ? "valid" : "invalid" }}
          </span>
        </div>

        <div v-for="entry in propsSchemaEntries" :key="entry.name" class="jse-field">
          <label class="jse-label">
            {{ entry.name }}
            <span v-if="entry.required" style="color: var(--jse-danger);">*</span>
          </label>
          <JseSwitch
            v-if="entry.schema.type === 'boolean'"
            :model-value="Boolean(currentOptions[entry.name])"
            @update:model-value="updateOption(entry.name, $event)"
          />
          <JseNumberInput
            v-else-if="entry.schema.type === 'number' || entry.schema.type === 'integer'"
            :model-value="
              typeof currentOptions[entry.name] === 'number'
                ? (currentOptions[entry.name] as number)
                : null
            "
            @update:model-value="
              updateOption(entry.name, $event === null ? undefined : $event)
            "
          />
          <JseSelect
            v-else-if="Array.isArray(entry.schema.oneOf)"
            :model-value="String(currentOptions[entry.name] ?? '')"
            :options="
              entry.schema.oneOf
                .filter((branch) => isObjectSchema(branch) && 'const' in branch)
                .map((branch) => {
                  const obj = branch as ObjectJSONSchema;
                  return {
                    label: obj.title ?? String(obj.const),
                    value: String(obj.const),
                  };
                })
            "
            @update:model-value="updateOption(entry.name, $event || undefined)"
          />
          <JseInput
            v-else
            :model-value="String(currentOptions[entry.name] ?? '')"
            @update:model-value="updateOption(entry.name, $event || undefined)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
