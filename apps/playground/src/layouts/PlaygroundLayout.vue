<script setup lang="ts">
import { JsonValidator, SchemaInferencer } from "@jse/vue";
import { computed } from "vue";
import { useRoute } from "vue-router";
import {
  providePlaygroundShell,
  usePlaygroundState,
} from "../composables/usePlaygroundState.ts";

providePlaygroundShell();

const route = useRoute();
const {
  locale,
  themeKey,
  shell,
  enableCustomKey,
  enableCustomOneOf,
  enableCustomType,
  showInferencer,
  showValidator,
  dataSchema,
} = usePlaygroundState();

const isSchemaTab = computed(() => route.name === "schema");

const navLinkClass = (active: boolean) =>
  [
    "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
    active
      ? "bg-indigo-600 text-white"
      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
  ].join(" ");
</script>

<template>
  <div
    class="min-h-screen bg-slate-50 text-slate-900 transition-colors"
    :class="{ 'dark bg-slate-950 text-slate-100': themeKey === 'dark' }"
  >
    <header class="border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div>
          <h1 class="text-base font-bold tracking-tight">
            {{ shell.appTitle }}
          </h1>
          <p class="text-xs text-slate-500 dark:text-slate-400">
            {{ shell.appSubtitle }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <select
            v-model="themeKey"
            class="jse-select w-auto text-xs"
            :aria-label="shell.themeAria"
          >
            <option value="light">{{ shell.themeLight }}</option>
            <option value="dark">{{ shell.themeDark }}</option>
            <option value="indigo">{{ shell.themeIndigo }}</option>
            <option value="emerald">{{ shell.themeEmerald }}</option>
            <option value="shadcn">{{ shell.themeShadcn }}</option>
            <option value="nuxtui">{{ shell.themeNuxtui }}</option>
          </select>

          <button
            type="button"
            class="jse-btn jse-btn-secondary jse-btn-sm"
            @click="locale = locale === 'zh' ? 'en' : 'zh'"
          >
            {{ locale === "zh" ? "中文 / EN" : "EN / 中文" }}
          </button>

          <button
            type="button"
            class="jse-btn jse-btn-secondary jse-btn-sm"
            @click="showInferencer = true"
          >
            {{ shell.inferFromJson }}
          </button>

          <button
            type="button"
            class="jse-btn jse-btn-primary jse-btn-sm"
            @click="showValidator = true"
          >
            {{ shell.validateJson }}
          </button>
        </div>
      </div>

      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-2 dark:border-slate-800">
        <nav class="flex items-center gap-1" aria-label="Playground tabs">
          <RouterLink
            :to="{ name: 'schema' }"
            role="tab"
            :aria-selected="route.name === 'schema'"
            :class="navLinkClass(route.name === 'schema')"
          >
            {{ shell.tabSchema }}
          </RouterLink>
          <RouterLink
            :to="{ name: 'ui-loop' }"
            role="tab"
            :aria-selected="route.name === 'ui-loop'"
            :class="navLinkClass(route.name === 'ui-loop')"
          >
            {{ shell.tabUiLoop }}
          </RouterLink>
          <RouterLink
            :to="{ name: 'preview' }"
            role="tab"
            :aria-selected="route.name === 'preview'"
            :class="navLinkClass(route.name === 'preview')"
          >
            {{ shell.tabPreview }}
          </RouterLink>
        </nav>

        <div v-if="isSchemaTab" class="flex flex-wrap items-center gap-3 text-xs">
          <label class="flex items-center gap-1.5 cursor-pointer">
            <input v-model="enableCustomKey" type="checkbox" />
            <span>{{ shell.customKeyInput }}</span>
          </label>
          <label class="flex items-center gap-1.5 cursor-pointer">
            <input v-model="enableCustomOneOf" type="checkbox" />
            <span>{{ shell.customOneOfInput }}</span>
          </label>
          <label class="flex items-center gap-1.5 cursor-pointer">
            <input v-model="enableCustomType" type="checkbox" />
            <span>{{ shell.customTypeSelector }}</span>
          </label>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-7xl p-4">
      <RouterView />
    </main>

    <SchemaInferencer
      :visible="showInferencer"
      @update:visible="showInferencer = $event"
      @schema-inferred="dataSchema = $event"
    />
    <JsonValidator
      :visible="showValidator"
      :schema="dataSchema"
      @update:visible="showValidator = $event"
    />
  </div>
</template>
