<script setup lang="ts">
import { en, zh } from "@jse/core";
import { provideTranslation } from "@jse/vue";
import { computed, provide, ref, watch } from "vue";
import { useRoute } from "vue-router";
import type { ThemeKey } from "../playground/themes.ts";
import {
  PLAYGROUND_LOCALE_KEY,
  PLAYGROUND_THEME_KEY,
  type ShellLocale,
  shellMessages,
} from "../shellI18n.ts";

const locale = ref<ShellLocale>("zh");
const themeKey = ref<ThemeKey>("light");

provideTranslation(() => (locale.value === "zh" ? zh : en));
provide(PLAYGROUND_LOCALE_KEY, locale);
provide(PLAYGROUND_THEME_KEY, themeKey);

const route = useRoute();
const shell = computed(() => shellMessages[locale.value]);

watch(
  shell,
  (messages) => {
    document.title = messages.documentTitle;
  },
  { immediate: true },
);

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
        </div>
      </div>

      <nav
        class="mx-auto flex max-w-7xl flex-wrap items-center gap-1 border-t border-slate-100 px-4 py-2 dark:border-slate-800"
        aria-label="Playground demos"
      >
        <RouterLink
          to="/schema"
          :aria-current="route.path === '/schema' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/schema')"
        >
          {{ shell.tabSchema }}
        </RouterLink>
        <RouterLink
          to="/key-input"
          :aria-current="route.path === '/key-input' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/key-input')"
        >
          {{ shell.tabKeyInput }}
        </RouterLink>
        <RouterLink
          to="/title-input"
          :aria-current="route.path === '/title-input' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/title-input')"
        >
          {{ shell.tabTitleInput }}
        </RouterLink>
        <RouterLink
          to="/type-selector"
          :aria-current="route.path === '/type-selector' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/type-selector')"
        >
          {{ shell.tabTypeSelector }}
        </RouterLink>
        <RouterLink
          to="/required-toggle"
          :aria-current="route.path === '/required-toggle' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/required-toggle')"
        >
          {{ shell.tabRequiredToggle }}
        </RouterLink>
        <RouterLink
          to="/delete-button"
          :aria-current="route.path === '/delete-button' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/delete-button')"
        >
          {{ shell.tabDeleteButton }}
        </RouterLink>
        <RouterLink
          to="/expand-symbol"
          :aria-current="route.path === '/expand-symbol' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/expand-symbol')"
        >
          {{ shell.tabExpandSymbol }}
        </RouterLink>
        <RouterLink
          to="/property-label"
          :aria-current="route.path === '/property-label' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/property-label')"
        >
          {{ shell.tabPropertyLabel }}
        </RouterLink>
        <RouterLink
          to="/enum-panel"
          :aria-current="route.path === '/enum-panel' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/enum-panel')"
        >
          {{ shell.tabEnumPanel }}
        </RouterLink>
        <RouterLink
          to="/type-panel"
          :aria-current="route.path === '/type-panel' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/type-panel')"
        >
          {{ shell.tabTypePanel }}
        </RouterLink>
        <RouterLink
          to="/object-panel"
          :aria-current="route.path === '/object-panel' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/object-panel')"
        >
          {{ shell.tabObjectPanel }}
        </RouterLink>
        <RouterLink
          to="/array-panel"
          :aria-current="route.path === '/array-panel' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/array-panel')"
        >
          {{ shell.tabArrayPanel }}
        </RouterLink>
        <RouterLink
          to="/string-formats"
          :aria-current="route.path === '/string-formats' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/string-formats')"
        >
          {{ shell.tabStringFormats }}
        </RouterLink>
        <RouterLink
          to="/property-hooks"
          :aria-current="route.path === '/property-hooks' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/property-hooks')"
        >
          {{ shell.tabPropertyHooks }}
        </RouterLink>
        <RouterLink
          to="/preview"
          :aria-current="route.path === '/preview' ? 'page' : undefined"
          :class="navLinkClass(route.path === '/preview')"
        >
          {{ shell.tabPreview }}
        </RouterLink>
      </nav>
    </header>

    <main class="mx-auto max-w-7xl p-4">
      <RouterView />
    </main>
  </div>
</template>
