import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router/index.ts";
import "./style.css";
import "@jse/vue-nuxtui/styles.css";
import "@jse/vue-shadcn/styles.css";

createApp(App).use(router).mount("#app");
