import { createRouter, createWebHistory } from "vue-router";
import PlaygroundLayout from "../layouts/PlaygroundLayout.vue";
import LivePreviewPage from "../views/LivePreviewPage.vue";
import SchemaEditorPage from "../views/SchemaEditorPage.vue";
import UiLoopPage from "../views/UiLoopPage.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      component: PlaygroundLayout,
      children: [
        { path: "", redirect: { name: "schema" } },
        {
          path: "schema",
          name: "schema",
          component: SchemaEditorPage,
          meta: { tab: "schema" },
        },
        {
          path: "ui-loop",
          name: "ui-loop",
          component: UiLoopPage,
          meta: { tab: "ui-loop" },
        },
        {
          path: "preview",
          name: "preview",
          component: LivePreviewPage,
          meta: { tab: "preview" },
        },
      ],
    },
  ],
});
