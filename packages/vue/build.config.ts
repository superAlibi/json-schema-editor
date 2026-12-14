import { defineBuildConfig } from "unbuild";

export default defineBuildConfig({
  entries: [
    {
      builder: "mkdist",
      input: "./src",
      pattern: ["**/*.ts"],
      format: "esm",
      loaders: ["js"],
      ext: "js",
    },
  ],
  declaration: true,
  clean: true,
  failOnWarn: false,
  externals: ["vue", "@jse/core", "@jse/ui-schema"],
});
