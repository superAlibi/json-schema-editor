import { defineBuildConfig } from "unbuild";

export default defineBuildConfig({
  entries: [
    {
      builder: "mkdist",
      input: "./src",
      pattern: ["**/*.vue"],
      loaders: ["vue"],
    },
    {
      builder: "mkdist",
      input: "./src",
      pattern: ["**/*.ts"],
      format: "esm",
      loaders: ["js"],
      ext: "js",
    },
    {
      builder: "mkdist",
      input: "./src",
      pattern: ["**/*.css"],
      loaders: ["postcss", "js"],
    },
  ],
  declaration: true,
  clean: true,
  failOnWarn: false,
  externals: [
    "vue",
    "@jse-editor/core",
    "@jse-editor/ui-schema",
    "@jse-editor/vue",
    "lucide-vue-next",
    /^@codemirror\//,
  ],
});
