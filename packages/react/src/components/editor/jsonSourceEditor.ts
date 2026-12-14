import { json } from "@codemirror/lang-json";
import { EditorState } from "@codemirror/state";
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { bracketMatching, foldGutter, foldKeymap, indentOnInput } from "@codemirror/language";
import { oneDark } from "@codemirror/theme-one-dark";

/** Pure-black chrome on top of oneDark token colors. */
const blackBodyTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "#000000",
      color: "#e5e7eb",
      height: "100%",
      fontSize: "0.8rem",
    },
    ".cm-scroller": {
      fontFamily: "var(--jse-font-mono)",
      lineHeight: "1.5",
      overflow: "auto",
    },
    ".cm-content": {
      caretColor: "#e5e7eb",
      padding: "0.5rem 0",
      minHeight: "100%",
    },
    ".cm-gutters": {
      backgroundColor: "#050505",
      color: "#6b7280",
      border: "none",
      borderRight: "1px solid #262626",
    },
    ".cm-gutter.cm-lineNumbers .cm-gutterElement": {
      padding: "0 0.75rem 0 0.5rem",
      minWidth: "2.25rem",
    },
    ".cm-activeLine": {
      backgroundColor: "rgba(255, 255, 255, 0.04)",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "rgba(255, 255, 255, 0.06)",
      color: "#d1d5db",
    },
    "&.cm-focused": {
      outline: "none",
    },
    "&.cm-focused .cm-cursor": {
      borderLeftColor: "#e5e7eb",
    },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": {
      backgroundColor: "rgba(96, 165, 250, 0.35)",
    },
  },
  { dark: true },
);

export function createJsonSourceExtensions(options: {
  readOnly: boolean;
  onDocChange: (value: string) => void;
}) {
  return [
    lineNumbers(),
    highlightActiveLine(),
    highlightActiveLineGutter(),
    history(),
    foldGutter(),
    indentOnInput(),
    bracketMatching(),
    json(),
    oneDark,
    blackBodyTheme,
    EditorView.lineWrapping,
    EditorView.editable.of(!options.readOnly),
    EditorState.readOnly.of(options.readOnly),
    keymap.of([...defaultKeymap, ...historyKeymap, ...foldKeymap]),
    EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        options.onDocChange(update.state.doc.toString());
      }
    }),
    EditorView.editorAttributes.of({
      "data-jse-json-editor": "",
      "aria-label": "JSON Schema source",
    }),
  ];
}

export function createJsonSourceState(
  doc: string,
  extensions: ReturnType<typeof createJsonSourceExtensions>,
) {
  return EditorState.create({
    doc,
    extensions,
  });
}

export { EditorView };
