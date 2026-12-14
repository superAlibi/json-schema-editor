import type { App } from "vue";
import "@jse-editor/vue-nuxt/styles.css";

/**
 * Shared Vue app entry for Astro islands (`@astrojs/vue` appEntrypoint).
 * Keep side-effect CSS here so every Vue demo island gets editor tokens.
 */
export default (app: App) => {
  void app;
};
