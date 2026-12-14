import type { JSONSchema } from "@jse-editor/core";
import {
  defineRendererEntry,
  isSlot,
  JsonSchemaEditor,
  rankWith,
} from "@jse-editor/react-shadcn";
import "@jse-editor/react-shadcn/styles.css";
import { PillStringFormat } from "@react-demos/PillStringFormat.tsx";
import { useMemo, useState } from "react";

type DemoId = "schema" | "string-format";

const initialSchema: JSONSchema = {
  type: "object",
  title: "Profile",
  properties: {
    email: { type: "string", format: "email", title: "Email" },
    age: { type: "integer", minimum: 0, title: "Age" },
    tags: { type: "array", items: { type: "string" }, title: "Tags" },
  },
  required: ["email"],
};

export default function PlaygroundReactDemoIsland({
  demo = "schema",
}: {
  demo?: DemoId;
}) {
  const [schema, setSchema] = useState<JSONSchema>(() => structuredClone(initialSchema));

  const renderers = useMemo(() => {
    if (demo !== "string-format") return [];
    return [
      defineRendererEntry({
        name: "docsPillStringFormat",
        title: "Pill stringFormat",
        renderer: PillStringFormat,
        tester: rankWith(5, isSlot("stringFormat")),
      }),
    ];
  }, [demo]);

  return (
    <div className="demo-island-shell react-demo-island not-content bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50">
      <p className="mb-3 border-b border-slate-200 pb-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        React island · docs demo · <code>/{demo}</code> ·{" "}
        <code>client:only=&quot;react&quot;</code> · shadcn
      </p>
      <JsonSchemaEditor
        schema={schema}
        renderers={renderers}
        onSchemaChange={setSchema}
      />
    </div>
  );
}
