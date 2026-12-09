import type { JSONSchema } from "@jse/core";
import {
  defineRendererEntry,
  isSlot,
  JsonSchemaEditor,
  rankWith,
} from "@jse/react";
import { type FC, useMemo, useState } from "react";
import { PillStringFormat } from "./PillStringFormat.tsx";

const initialSchema: JSONSchema = {
  type: "object",
  title: "Profile",
  properties: {
    email: { type: "string", format: "email", title: "Email" },
    age: { type: "integer", minimum: 0 },
    tags: { type: "array", items: { type: "string" } },
  },
  required: ["email"],
};

export const App: FC = () => {
  const [schema, setSchema] = useState<JSONSchema>(initialSchema);

  const renderers = useMemo(
    () => [
      defineRendererEntry({
        name: "playgroundPillStringFormat",
        renderer: PillStringFormat,
        tester: rankWith(5, isSlot("stringFormat")),
      }),
    ],
    [],
  );

  return (
    <div className="app">
      <header className="app-header">
        <h1>@jse/react playground</h1>
        <p>
          Minimal host demo: same registry slots as Vue (here: custom{" "}
          <code>stringFormat</code>). Not a Form UI Schema product.
        </p>
      </header>

      <JsonSchemaEditor
        schema={schema}
        renderers={renderers}
        onSchemaChange={setSchema}
      />
    </div>
  );
};
