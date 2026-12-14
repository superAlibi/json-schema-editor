<script setup lang="ts">
import { en, zh } from "@jse-editor/core";
import { provideTranslation } from "@jse-editor/vue-nuxt";
import type { ThemeKey } from "@vue-demos/lib/themes.ts";
import {
  PLAYGROUND_LOCALE_KEY,
  PLAYGROUND_THEME_KEY,
  type ShellLocale,
} from "@vue-demos/shellI18n.ts";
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
import { type UiLibKey, uiLibToThemeKey } from "../../lib/uiLib.ts";

const props = withDefaults(
  defineProps<{
    demo: string;
    locale?: ShellLocale;
    /** Kept for island props compatibility; Vue demos always use Nuxt UI. */
    uiLib?: UiLibKey;
  }>(),
  {
    locale: "zh",
    uiLib: "nuxtui",
  },
);

const locale = ref<ShellLocale>(props.locale);
const isDark = ref(false);
const themeKey = ref<ThemeKey>(uiLibToThemeKey(props.uiLib));

watch(
  () => props.uiLib,
  (next) => {
    themeKey.value = uiLibToThemeKey(next ?? "nuxtui");
  },
);

provideTranslation(() => (locale.value === "zh" ? zh : en));
provide(PLAYGROUND_LOCALE_KEY, locale);
provide(PLAYGROUND_THEME_KEY, themeKey);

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
  schema: () => import("@vue-demos/pages/schema.vue"),
  "key-input": () => import("@vue-demos/pages/key-input.vue"),
  "title-input": () => import("@vue-demos/pages/title-input.vue"),
  "type-selector": () => import("@vue-demos/pages/type-selector.vue"),
  "required-toggle": () => import("@vue-demos/pages/required-toggle.vue"),
  "delete-button": () => import("@vue-demos/pages/delete-button.vue"),
  "expand-symbol": () => import("@vue-demos/pages/expand-symbol.vue"),
  "property-label": () => import("@vue-demos/pages/property-label.vue"),
  "enum-panel": () => import("@vue-demos/pages/enum-panel.vue"),
  "type-panel": () => import("@vue-demos/pages/type-panel.vue"),
  "object-panel": () => import("@vue-demos/pages/object-panel.vue"),
  "array-panel": () => import("@vue-demos/pages/array-panel.vue"),
  "string-formats": () => import("@vue-demos/pages/string-formats.vue"),
  "property-hooks": () => import("@vue-demos/pages/property-hooks.vue"),
  preview: () => import("@vue-demos/pages/preview.vue"),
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
        Vue island · docs demo
        <code class="ml-1">/{{ demo }}</code>
        ·
        <code>client:only="vue"</code>
        ·
        <span>{{ isDark ? (locale === "zh" ? "暗色（随站点）" : "Dark (site)") : locale === "zh" ? "亮色（随站点）" : "Light (site)" }}</span>
      </p>
      <div class="flex items-center gap-2">
        <span class="text-xs text-slate-500 dark:text-slate-400">Nuxt UI</span>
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
      Unknown docs demo:
      <code>{{ demo }}</code>
    </p>
  </div>
</template>
