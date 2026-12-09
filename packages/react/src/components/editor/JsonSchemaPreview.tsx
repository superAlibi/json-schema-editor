import type { JSONSchema } from "@jse/core";
import { Download } from "lucide-react";
import { type FC, useEffect, useRef, useState } from "react";
import { useTranslation } from "../../hooks/useTranslation.ts";
import { JseButton } from "../primitives/JseButton.tsx";
import {
  createJsonSourceExtensions,
  createJsonSourceState,
  EditorView,
} from "./jsonSourceEditor.ts";

export type JsonSchemaPreviewProps = {
  schema: JSONSchema;
  readOnly?: boolean;
  onSchemaChange?: (schema: JSONSchema) => void;
};

export const JsonSchemaPreview: FC<JsonSchemaPreviewProps> = ({
  schema,
  readOnly = false,
  onSchemaChange,
}) => {
  const t = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const [text, setText] = useState(() => JSON.stringify(schema, null, 2));
  const [parseError, setParseError] = useState<string | null>(null);
  const isEditingLocally = useRef(false);
  const applyingExternal = useRef(false);
  const onSchemaChangeRef = useRef(onSchemaChange);
  onSchemaChangeRef.current = onSchemaChange;
  const readOnlyRef = useRef(readOnly);
  readOnlyRef.current = readOnly;
  const tRef = useRef(t);
  tRef.current = t;

  const applySourceText = (val: string) => {
    if (applyingExternal.current) {
      setText(val);
      return;
    }
    setText(val);
    if (readOnlyRef.current) return;

    try {
      const parsed = JSON.parse(val);
      if (typeof parsed !== "object" && typeof parsed !== "boolean") {
        setParseError(tRef.current.visualizerInvalidJson);
        return;
      }
      setParseError(null);
      isEditingLocally.current = true;
      onSchemaChangeRef.current?.(parsed as JSONSchema);
      setTimeout(() => {
        isEditingLocally.current = false;
      }, 0);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : tRef.current.visualizerInvalidJson);
    }
  };

  const setEditorDoc = (serialized: string) => {
    const view = viewRef.current;
    if (!view) return;
    applyingExternal.current = true;
    view.dispatch({
      changes: {
        from: 0,
        to: view.state.doc.length,
        insert: serialized,
      },
    });
    applyingExternal.current = false;
  };

  const mountEditor = () => {
    if (!hostRef.current) return;
    viewRef.current?.destroy();
    hostRef.current.replaceChildren();
    const extensions = createJsonSourceExtensions({
      readOnly,
      onDocChange: applySourceText,
    });
    viewRef.current = new EditorView({
      state: createJsonSourceState(text, extensions),
      parent: hostRef.current,
    });
  };

  useEffect(() => {
    mountEditor();
    return () => {
      viewRef.current?.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isEditingLocally.current) return;
    const serialized = JSON.stringify(schema, null, 2);
    if (serialized === text) return;
    setText(serialized);
    setParseError(null);
    setEditorDoc(serialized);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schema]);

  useEffect(() => {
    mountEditor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readOnly]);

  const handleDownload = () => {
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = t.visualizerDownloadFileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="jse-json-panel">
      <div className="jse-toolbar">
        <span className="jse-title">{t.schemaEditorEditModeJson}</span>
        <JseButton type="button" variant="ghost" size="sm" onClick={handleDownload}>
          <Download size={14} aria-hidden="true" />
          <span>{t.visualizerDownloadTitle}</span>
        </JseButton>
      </div>

      <div ref={hostRef} className="jse-json-editor-host" data-jse-json-textarea="" />

      {parseError ? (
        <div className="jse-json-error" role="alert">
          {parseError}
        </div>
      ) : null}
    </div>
  );
};

export default JsonSchemaPreview;
