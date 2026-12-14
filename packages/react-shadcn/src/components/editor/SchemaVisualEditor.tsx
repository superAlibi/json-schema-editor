import {
  AddFieldButtonProvider,
  SchemaVisualEditor as SchemaVisualEditorShell,
  type SchemaVisualEditorProps as ShellProps,
} from "@jse-editor/react";
import { type FC, useMemo } from "react";
import { createDefaultEditorRenderers } from "../../renderers/defaultRenderers.ts";
import { AddFieldButton } from "./AddFieldButton.tsx";

export type SchemaVisualEditorProps = Omit<ShellProps, "defaultRenderers">;

export const SchemaVisualEditor: FC<SchemaVisualEditorProps> = (props) => {
  const defaultRenderers = useMemo(() => createDefaultEditorRenderers(), []);
  return (
    <AddFieldButtonProvider component={AddFieldButton}>
      <SchemaVisualEditorShell {...props} defaultRenderers={defaultRenderers} />
    </AddFieldButtonProvider>
  );
};

export default SchemaVisualEditor;
