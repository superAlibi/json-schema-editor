import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import VueRouter from "vue-router/vite";

export default defineConfig({
  plugins: [
    // Must run before @vitejs/plugin-vue
    VueRouter({
      routesFolder: "src/pages",
      dts: "src/route-map.d.ts",
      // Explicit: silence Vue Router 5 default-change warning while on Vite 6.
      caseSensitive: false,
    }),
    vue(),
    tailwindcss(),
  ],
});
