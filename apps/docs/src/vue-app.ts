import type { App } from "vue";
import "@jse/vue/styles.css";
import "@jse/vue-nuxtui/styles.css";
import "@jse/vue-shadcn/styles.css";

/**
 * Shared Vue app entry for Astro islands (`@astrojs/vue` appEntrypoint).
 * Keep side-effect CSS here so every playground demo island gets editor tokens.
 */
export default (app: App) => {
  void app;
};
