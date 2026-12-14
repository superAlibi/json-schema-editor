import type {
  EditorFieldType,
  JSONSchema,
  LocaleCode,
  MessageOverrides,
  StringFormatsConfig,
} from "@jse-editor/core";
import type {
  EditorRendererEntry,
  EditorThemeClasses,
  EditorThemePreset,
} from "@jse-editor/ui-schema";
import {
  AddFieldButtonProvider,
  JsonSchemaEditor as JsonSchemaEditorShell,
  type JsonSchemaEditorProps as ShellProps,
} from "@jse-editor/react";
import { type ComponentType, type FC, useMemo } from "react";
import { createDefaultEditorRenderers } from "../../renderers/defaultRenderers.ts";
import { AddFieldButton } from "./AddFieldButton.tsx";

export type JsonSchemaEditorProps = Omit<ShellProps, "defaultRenderers" | "rootClass">;

export const JsonSchemaEditor: FC<JsonSchemaEditorProps> = (props) => {
  const defaultRenderers = useMemo(() => createDefaultEditorRenderers(), []);
  return (
    <AddFieldButtonProvider component={AddFieldButton}>
      <JsonSchemaEditorShell
        {...props}
        defaultRenderers={defaultRenderers}
        rootClass="jse-shadcn"
      />
    </AddFieldButtonProvider>
  );
};

export default JsonSchemaEditor;
