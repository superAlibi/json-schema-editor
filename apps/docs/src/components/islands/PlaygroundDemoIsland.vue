<script setup lang="ts">
import { en, zh } from "@jse/core";
import { provideTranslation } from "@jse/vue";
import type { ThemeKey } from "@playground/playground/themes.ts";
import {
  PLAYGROUND_LOCALE_KEY,
  PLAYGROUND_THEME_KEY,
  type ShellLocale,
} from "@playground/shellI18n.ts";
import {
  type Component,
  computed,
  defineAsyncComponent,
  onMounted,
  onUnmounted,
  provide,
  ref,
  watch,
} from "vue";
import { watchStarlightDark } from "../../lib/starlightColorMode.ts";
import { type UiLibKey, UI_LIB_OPTIONS, uiLibToThemeKey } from "../../lib/uiLib.ts";

const props = withDefaults(
  defineProps<{
    demo: string;
    locale?: ShellLocale;
    /** Initial UI kit; color mode always follows Starlight. */
    uiLib?: UiLibKey;
  }>(),
  {
    locale: "zh",
    uiLib: "default",
  },
);

const locale = ref<ShellLocale>(props.locale);
const uiLib = ref<UiLibKey>(props.uiLib);
const isDark = ref(false);
const themeKey = ref<ThemeKey>(uiLibToThemeKey(props.uiLib));

watch(
  uiLib,
  (next) => {
    themeKey.value = uiLibToThemeKey(next);
  },
  { immediate: true },
);

provideTranslation(() => (locale.value === "zh" ? zh : en));
provide(PLAYGROUND_LOCALE_KEY, locale);
provide(PLAYGROUND_THEME_KEY, themeKey);

const uiLibAria = computed(() =>
  locale.value === "zh" ? "UI 库预设" : "UI library preset",
);

let stopColorWatch: (() => void) | undefined;
onMounted(() => {
  stopColorWatch = watchStarlightDark((dark) => {
    isDark.value = dark;
  });
});
onUnmounted(() => {
  stopColorWatch?.();
});

const loaders: Record<string, () => Promise<{ default: Component }>> = {
  schema: () => import("@playground/pages/schema.vue"),
  "key-input": () => import("@playground/pages/key-input.vue"),
  "title-input": () => import("@playground/pages/title-input.vue"),
  "type-selector": () => import("@playground/pages/type-selector.vue"),
  "required-toggle": () => import("@playground/pages/required-toggle.vue"),
  "delete-button": () => import("@playground/pages/delete-button.vue"),
  "expand-symbol": () => import("@playground/pages/expand-symbol.vue"),
  "property-label": () => import("@playground/pages/property-label.vue"),
  "enum-panel": () => import("@playground/pages/enum-panel.vue"),
  "type-panel": () => import("@playground/pages/type-panel.vue"),
  "object-panel": () => import("@playground/pages/object-panel.vue"),
  "array-panel": () => import("@playground/pages/array-panel.vue"),
  "string-formats": () => import("@playground/pages/string-formats.vue"),
  "property-hooks": () => import("@playground/pages/property-hooks.vue"),
  preview: () => import("@playground/pages/preview.vue"),
};

const DemoPage = computed(() => {
  const load = loaders[props.demo];
  if (!load) {
    return null;
  }
  return defineAsyncComponent(load);
});
</script>

<template>
  <div
    class="demo-island-shell not-content min-h-[24rem]"
    :class="isDark ? 'dark' : ''"
    :data-theme="isDark ? 'dark' : 'light'"
  >
    <div class="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
      <p class="text-xs text-slate-500 dark:text-slate-400">
        Vue island · playground
        <code class="ml-1">/{{ demo }}</code>
        ·
        <code>client:only="vue"</code>
        ·
        <span>{{ isDark ? (locale === "zh" ? "暗色（随站点）" : "Dark (site)") : locale === "zh" ? "亮色（随站点）" : "Light (site)" }}</span>
      </p>
      <div class="flex items-center gap-2">
        <select
          v-model="uiLib"
          class="jse-select w-auto text-xs"
          :aria-label="uiLibAria"
        >
          <option
            v-for="opt in UI_LIB_OPTIONS"
            :key="opt.value"
            :value="opt.value"
          >
            {{ locale === "zh" ? opt.labelZh : opt.labelEn }}
          </option>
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

    <component :is="DemoPage" v-if="DemoPage" />
    <p v-else class="text-sm text-red-600 dark:text-red-400">
      Unknown playground demo:
      <code>{{ demo }}</code>
    </p>
  </div>
</template>
