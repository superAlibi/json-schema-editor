<script setup lang="ts">
import { isObjectSchema, type JSONSchema, type ObjectJSONSchema } from "@jse/core";
import {
  type ComponentDefinition,
  type ComponentRegistry,
  createUiSchemaStore,
  type EditorUiSchema,
  type EditorUiSchemaNode,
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
    /** Read-only data JSON Schema used strictly to discover editable field paths. */
    schema: JSONSchema;
    /** Current UI definition bound to the data schema by path. */
    uiSchema: EditorUiSchema<Component>;
    /** Component-as-Function registry supplying available widgets and their `propsSchema`. */
    componentRegistry: ComponentRegistry<Component>;
    /** Optional version counter to trigger reactive refresh when `componentRegistry.updatePropsSchema` mutates in place. */
    registryVersion?: number;
  }>(),
  { registryVersion: 0 },
);

const emit = defineEmits<{
  "update:uiSchema": [uiSchema: EditorUiSchema<Component>];
}>();

const store = createUiSchemaStore<Component>(props.uiSchema);
const localUiSchema = ref<EditorUiSchema<Component>>(store.getSnapshot());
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
    if (!collected.has(key)) {
      collected.set(key, entry.path);
    }
  }

  return Array.from(collected.entries()).map(([key, path]) => ({
    key,
    path,
    label: key === "(root)" ? "(root) — Global Defaults" : key === "*" ? "* — Wildcard" : key,
  }));
});

const activePath = computed(() => keyToPath(selectedPathKey.value));

const rawDirectives = computed<EditorUiSchemaNode<Component>>(() => {
  const match = store.getEntries().find((entry) => pathToKey(entry.path) === selectedPathKey.value);
  return match?.directives ?? {};
});

const keyWidgets = computed(() => {
  void props.registryVersion;
  return props.componentRegistry.listBySlot("keyInput");
});
const titleWidgets = computed(() => {
  void props.registryVersion;
  return props.componentRegistry.listBySlot("titleInput");
});
const oneOfWidgets = computed(() => {
  void props.registryVersion;
  return props.componentRegistry.listBySlot("oneOfInput");
});
const typeWidgets = computed(() => {
  void props.registryVersion;
  return props.componentRegistry.listBySlot("typeSelector");
});

const activeWidgetName = computed<string | undefined>(() => {
  const d = rawDirectives.value;
  if (typeof d["ui:keyWidget"] === "string") return d["ui:keyWidget"];
  if (typeof d["ui:titleWidget"] === "string") return d["ui:titleWidget"];
  if (typeof d["ui:oneOfWidget"] === "string") return d["ui:oneOfWidget"];
  if (typeof d["ui:typeWidget"] === "string") return d["ui:typeWidget"];
  return undefined;
});

const activeComponentDef = computed<ComponentDefinition<Component> | undefined>(() => {
  void props.registryVersion;
  return activeWidgetName.value ? props.componentRegistry.get(activeWidgetName.value) : undefined;
});

const activePropsSchema = computed<ObjectJSONSchema | null>(() => {
  void props.registryVersion;
  if (!activeComponentDef.value) return null;
  return resolveComponentPropsSchema(activeComponentDef.value).schema;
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
  ...(activeComponentDef.value?.defaultOptions ?? {}),
  ...(rawDirectives.value["ui:options"] ?? {}),
}));

const optionValidation = computed(() => {
  void props.registryVersion;
  if (!activeWidgetName.value) return null;
  return props.componentRegistry.validateOptions(
    activeWidgetName.value,
    rawDirectives.value["ui:options"],
  );
});

const updateDirective = <K extends keyof EditorUiSchemaNode<Component>>(
  key: K,
  value: EditorUiSchemaNode<Component>[K] | undefined,
) => {
  store.patchAtPath(activePath.value, { [key]: value || undefined });
};

const updateOption = (optionKey: string, value: unknown) => {
  const next = { ...(rawDirectives.value["ui:options"] ?? {}) };
  if (value === undefined || value === "") {
    delete next[optionKey];
  } else {
    next[optionKey] = value;
  }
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
        <label class="jse-label">Target Schema Path (read-only binding)</label>
        <JseSelect
          :model-value="selectedPathKey"
          :options="availablePaths.map((p) => ({ label: p.label, value: p.key }))"
          @update:model-value="selectedPathKey = $event"
        />
      </div>

      <div class="jse-grid-2">
        <div class="jse-field">
          <label class="jse-label">ui:keyWidget</label>
          <JseSelect
            :model-value="typeof rawDirectives['ui:keyWidget'] === 'string' ? rawDirectives['ui:keyWidget'] : ''"
            :options="[
              { label: '(default)', value: '' },
              ...keyWidgets.map((w) => ({ label: w.title ?? w.name, value: w.name })),
            ]"
            @update:model-value="updateDirective('ui:keyWidget', $event || undefined)"
          />
        </div>

        <div class="jse-field">
          <label class="jse-label">ui:titleWidget</label>
          <JseSelect
            :model-value="typeof rawDirectives['ui:titleWidget'] === 'string' ? rawDirectives['ui:titleWidget'] : ''"
            :options="[
              { label: '(default)', value: '' },
              ...titleWidgets.map((w) => ({ label: w.title ?? w.name, value: w.name })),
            ]"
            @update:model-value="updateDirective('ui:titleWidget', $event || undefined)"
          />
        </div>

        <div class="jse-field">
          <label class="jse-label">ui:oneOfWidget</label>
          <JseSelect
            :model-value="typeof rawDirectives['ui:oneOfWidget'] === 'string' ? rawDirectives['ui:oneOfWidget'] : ''"
            :options="[
              { label: '(default)', value: '' },
              ...oneOfWidgets.map((w) => ({ label: w.title ?? w.name, value: w.name })),
            ]"
            @update:model-value="updateDirective('ui:oneOfWidget', $event || undefined)"
          />
        </div>

        <div class="jse-field">
          <label class="jse-label">ui:typeWidget</label>
          <JseSelect
            :model-value="typeof rawDirectives['ui:typeWidget'] === 'string' ? rawDirectives['ui:typeWidget'] : ''"
            :options="[
              { label: '(default)', value: '' },
              ...typeWidgets.map((w) => ({ label: w.title ?? w.name, value: w.name })),
            ]"
            @update:model-value="updateDirective('ui:typeWidget', $event || undefined)"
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

      <div v-if="activeComponentDef && propsSchemaEntries.length > 0" class="jse-stack jse-section-divider">
        <div class="jse-row-gap" style="justify-content: space-between;">
          <span class="jse-title" style="font-size: 0.875rem;">
            Widget Options ({{ activeComponentDef.title ?? activeComponentDef.name }} — driven by propsSchema)
          </span>
          <span
            v-if="optionValidation"
            class="jse-badge"
            :class="optionValidation.valid ? 'jse-badge-string' : 'jse-badge-oneof'"
          >
            {{ optionValidation.valid ? "Valid ui:options" : "Invalid ui:options" }}
          </span>
        </div>

        <div class="jse-grid-2">
          <div v-for="entry in propsSchemaEntries" :key="entry.name" class="jse-field">
            <label class="jse-label">
              {{ entry.schema.title ?? entry.name }}
              <span v-if="entry.required" style="color: var(--jse-danger);">*</span>
            </label>

            <JseSelect
              v-if="Array.isArray(entry.schema.oneOf) && entry.schema.oneOf.length > 0"
              :model-value="String(currentOptions[entry.name] ?? '')"
              :options="[
                { label: '(unset)', value: '' },
                ...entry.schema.oneOf.map((branch) => {
                  const obj = typeof branch === 'object' && branch !== null ? branch : {};
                  const value = 'const' in obj ? String((obj as any).const) : String(branch);
                  const label = (obj as any).title ? String((obj as any).title) : value;
                  return { label, value };
                }),
              ]"
              @update:model-value="updateOption(entry.name, $event || undefined)"
            />

            <div v-else-if="entry.schema.type === 'boolean'" class="jse-row-gap">
              <JseSwitch
                :model-value="Boolean(currentOptions[entry.name])"
                @update:model-value="updateOption(entry.name, $event)"
              />
              <span class="jse-muted">{{ entry.schema.description ?? entry.name }}</span>
            </div>

            <JseNumberInput
              v-else-if="entry.schema.type === 'number' || entry.schema.type === 'integer'"
              :model-value="typeof currentOptions[entry.name] === 'number' ? (currentOptions[entry.name] as number) : null"
              :step="entry.schema.type === 'integer' ? 1 : 'any'"
              @update:model-value="updateOption(entry.name, $event ?? undefined)"
            />

            <JseInput
              v-else
              :model-value="currentOptions[entry.name] !== undefined ? String(currentOptions[entry.name]) : ''"
              :placeholder="entry.schema.description ?? `Enter ${entry.name}`"
              @update:model-value="updateOption(entry.name, $event || undefined)"
            />
          </div>
        </div>

        <div v-if="optionValidation && !optionValidation.valid" class="jse-error">
          <div v-for="(err, idx) in optionValidation.errors ?? []" :key="idx">
            <code>{{ err.path }}</code>: {{ err.message }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
