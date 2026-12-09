export type DemoEntry = {
  /** Matches `apps/playground/src/pages/<id>.vue` (except index). */
  id: string;
  title: string;
  blurb: string;
};

/** Playground file routes exposed as Astro Vue islands. */
export const DEMO_ENTRIES: DemoEntry[] = [
  {
    id: "schema",
    title: "Schema Editor",
    blurb: "默认数据 Schema 编辑器（推断 / 校验）。",
  },
  {
    id: "key-input",
    title: "keyInput",
    blurb: "自定义 keyInput renderer（DictKeySelect）。",
  },
  {
    id: "title-input",
    title: "titleInput",
    blurb: "自定义 titleInput renderer（CatalogTitleInput）。",
  },
  {
    id: "type-selector",
    title: "typeSelector",
    blurb: "自定义 typeSelector（PillTypeSelector）。",
  },
  {
    id: "required-toggle",
    title: "requiredToggle",
    blurb: "自定义 requiredToggle（ChipRequiredToggle）。",
  },
  {
    id: "delete-button",
    title: "deleteButton",
    blurb: "自定义 deleteButton（TextDeleteButton）。",
  },
  {
    id: "expand-symbol",
    title: "expandSymbol",
    blurb: "自定义 expandSymbol。",
  },
  {
    id: "property-label",
    title: "label",
    blurb: "自定义 label 父槽位（压制子槽位）。",
  },
  {
    id: "enum-panel",
    title: "enum typePanel",
    blurb: "自定义 enum typePanel + 批量导入。",
  },
  {
    id: "type-panel",
    title: "typePanel",
    blurb: "自定义 string typePanel；不支持类型隐藏面板。",
  },
  {
    id: "object-panel",
    title: "object typePanel",
    blurb: "自定义 object typePanel（CompactObjectPanel）。",
  },
  {
    id: "array-panel",
    title: "array typePanel",
    blurb: "自定义 array typePanel（CompactArrayPanel）。",
  },
  {
    id: "string-formats",
    title: "stringFormats",
    blurb: "stringFormats 选项 + 可选 stringFormat 槽位。",
  },
  {
    id: "property-hooks",
    title: "property hooks",
    blurb: "属性树 hooks / expand 相关示例。",
  },
  {
    id: "preview",
    title: "Live preview",
    blurb: "表单预览 + Ajv 校验。",
  },
];

export function getDemo(id: string): DemoEntry | undefined {
  return DEMO_ENTRIES.find((d) => d.id === id);
}
