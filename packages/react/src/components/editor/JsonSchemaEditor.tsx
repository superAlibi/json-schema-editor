import type {
  EditorFieldType,
  JSONSchema,
  LocaleCode,
  MessageOverrides,
  StringFormatsConfig,
} from "@jse-editor/core";
import { resolveMessages, resolveRootTypeControl, retainRootIdentity } from "@jse-editor/core";
import {
  type EditorRendererEntry,
  type EditorThemeClasses,
  type EditorThemePreset,
  mergeThemePresets,
} from "@jse-editor/ui-schema";
import {
  type ComponentType,
  type CSSProperties,
  type FC,
  type PointerEvent as ReactPointerEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  EditorRenderersProvider,
  type ReactRenderer,
} from "../../hooks/useEditorRenderers.ts";
import { PropertyExpandProvider } from "../../hooks/usePropertyExpand.ts";
import {
  SchemaStoreProvider,
  useControlledSchemaStore,
  useSchemaSnapshot,
} from "../../hooks/useSchemaStore.ts";
import {
  mergeThemeClass,
  ThemeClassesProvider,
  useThemeClasses,
} from "../../hooks/useThemeClasses.ts";
import { TranslationProvider, useTranslation } from "../../hooks/useTranslation.ts";
import type {
  VisualToolbarActionHandlers,
  VisualToolbarRenderProp,
} from "../../visualToolbar.ts";
import { JsonSchemaPreview } from "./JsonSchemaPreview.tsx";
import { SchemaVisualEditor } from "./SchemaVisualEditor.tsx";

export type JsonSchemaEditorProps = {
  schema?: JSONSchema;
  /**
   * Controlled root schema editor type (`EditorFieldType`).
   * When set, the store root is converted to match (see ADR-0006 / ADR-0009).
   * The visual toolbar includes a root type picker; hosts may still bind their own UI.
   */
  rootType?: EditorFieldType;
  /**
   * Initial root `schema.title` seed. Applied once when the store is created;
   * the visual root meta panel remains editable afterward.
   */
  title?: string;
  /**
   * Initial root `schema.description` seed. Applied once when the store is created;
   * the visual root meta panel remains editable afterward.
   */
  description?: string;
  readOnly?: boolean;
  showJsonEditor?: boolean;
  showFullscreen?: boolean;
  /**
   * Optional overrides for visual toolbar actions (添加字段 / 修改分组 / 全屏).
   * See ADR-0010 / `docs/specs/visual-toolbar.md`.
   */
  toolbarActions?: VisualToolbarActionHandlers;
  renderToolbar?: VisualToolbarRenderProp;
  renderToolbarStart?: VisualToolbarRenderProp;
  renderToolbarActions?: VisualToolbarRenderProp;
  renderToolbarEnd?: VisualToolbarRenderProp;
  /**
   * Lowest-rank built-in entries. Theme packs (e.g. `@jse-editor/react-shadcn`) pass their
   * renderer set here; the framework shell does not ship defaults.
   */
  defaultRenderers?: EditorRendererEntry<ComponentType<any>>[];
  /** JSON Forms–style renderer entries (appended after defaults + theme). */
  renderers?: EditorRendererEntry<ComponentType<any>>[];
  theme?: EditorThemeClasses;
  themePreset?: EditorThemePreset<ComponentType<any>>;
  enableEnumType?: boolean;
  disabledFieldTypes?: EditorFieldType[];
  hidePropertyMeta?: boolean;
  /**
   * Customize string `format` options.
   * Pass a string to append one format, or an array to replace all built-ins.
   * Built-ins: `BUILTIN_STRING_FORMATS` from `@jse-editor/core`.
   */
  stringFormats?: StringFormatsConfig;
  /** Optional locale (`en` / `zh` / registered). See ADR-0004. */
  locale?: LocaleCode;
  /** Partial message overlay on the resolved locale catalog. */
  messages?: MessageOverrides;
  /** Extra root class (theme packs may add e.g. `jse-shadcn`). */
  rootClass?: string;
  onSchemaChange?: (schema: JSONSchema) => void;
  onRootTypeChange?: (rootType: EditorFieldType) => void;
};

const JsonSchemaEditorBody: FC<{
  readOnly: boolean;
  showJsonEditor: boolean;
  showFullscreen: boolean;
  tokenStyle: CSSProperties;
  rootClass?: string;
  toolbarActions?: VisualToolbarActionHandlers;
  renderToolbar?: VisualToolbarRenderProp;
  renderToolbarStart?: VisualToolbarRenderProp;
  renderToolbarActions?: VisualToolbarRenderProp;
  renderToolbarEnd?: VisualToolbarRenderProp;
  onJsonPanelChange: (nextSchema: JSONSchema) => void;
}> = ({
  readOnly,
  showJsonEditor,
  showFullscreen,
  tokenStyle,
  rootClass,
  toolbarActions,
  renderToolbar,
  renderToolbarStart,
  renderToolbarActions,
  renderToolbarEnd,
  onJsonPanelChange,
}) => {
  const t = useTranslation();
  const theme = useThemeClasses();
  const snapshot = useSchemaSnapshot();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const splitRef = useRef<HTMLDivElement>(null);
  const [jsonPanelWidthPercent, setJsonPanelWidthPercent] = useState(40);
  const [isSplitDragging, setIsSplitDragging] = useState(false);

  const splitStyle = {
    "--jse-json-panel-width": `${jsonPanelWidthPercent}%`,
  } as CSSProperties;

  const startSplitDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!showJsonEditor) return;
    const split = splitRef.current;
    if (!split) return;

    event.preventDefault();
    setIsSplitDragging(true);
    const rect = split.getBoundingClientRect();
    const pointerId = event.pointerId;
    const target = event.currentTarget;
    target.setPointerCapture?.(pointerId);

    const onMove = (moveEvent: PointerEvent) => {
      const ratio = (moveEvent.clientX - rect.left) / rect.width;
      const jsonPercent = (1 - ratio) * 100;
      setJsonPanelWidthPercent(Math.min(75, Math.max(20, jsonPercent)));
    };

    const onUp = () => {
      setIsSplitDragging(false);
      target.releasePointerCapture?.(pointerId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const base = isFullscreen ? "jse-root jse-fullscreen" : "jse-root";
  const root = rootClass ? `${base} ${rootClass}` : base;

  return (
    <div
      className={mergeThemeClass(root, theme.root)}
      style={tokenStyle}
      data-jse-root=""
    >
      <div
        ref={splitRef}
        className={`jse-split${showJsonEditor ? "" : " jse-split-single"}`}
        style={splitStyle}
      >
        <SchemaVisualEditor
          readOnly={readOnly}
          shellTitle={t.schemaEditorTitle}
          showFullscreenToggle={showFullscreen}
          fullscreen={isFullscreen}
          onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
          toolbarActions={toolbarActions}
          renderToolbar={renderToolbar}
          renderToolbarStart={renderToolbarStart}
          renderToolbarActions={renderToolbarActions}
          renderToolbarEnd={renderToolbarEnd}
        />
        {showJsonEditor ? (
          <button
            type="button"
            className={`jse-split-divider${isSplitDragging ? " is-dragging" : ""}`}
            aria-label={t.schemaEditorResizePanels}
            aria-orientation="vertical"
            data-jse-split-divider=""
            onPointerDown={startSplitDrag}
          />
        ) : null}
        {showJsonEditor ? (
          <JsonSchemaPreview
            schema={snapshot}
            readOnly={readOnly}
            onSchemaChange={onJsonPanelChange}
          />
        ) : null}
      </div>
    </div>
  );
};

export const JsonSchemaEditor: FC<JsonSchemaEditorProps> = ({
  schema = { type: "object", properties: {} },
  rootType,
  title,
  description,
  readOnly = false,
  showJsonEditor = true,
  showFullscreen = true,
  toolbarActions,
  renderToolbar,
  renderToolbarStart,
  renderToolbarActions,
  renderToolbarEnd,
  defaultRenderers = [],
  renderers,
  theme,
  themePreset,
  enableEnumType = true,
  disabledFieldTypes = [],
  hidePropertyMeta,
  stringFormats,
  locale,
  messages,
  rootClass,
  onSchemaChange,
  onRootTypeChange,
}) => {
  const ancestorTranslation = useTranslation();
  const translation = useMemo(() => {
    if (locale === undefined && messages === undefined) return ancestorTranslation;
    return resolveMessages({ locale, messages });
  }, [ancestorTranslation, locale, messages]);

  const mergedPreset = useMemo(
    () =>
      mergeThemePresets<ReactRenderer>(
        themePreset as EditorThemePreset<ReactRenderer> | undefined,
        theme ? { classes: theme } : undefined,
      ),
    [themePreset, theme],
  );

  const store = useControlledSchemaStore(schema, {
    rootType,
    title,
    description,
    enableEnumType,
    onSchemaChange,
    onRootTypeChange,
  });
  const tokenStyle = (mergedPreset.tokens ?? {}) as CSSProperties;

  const handleJsonPanelChange = (nextSchema: JSONSchema) => {
    const resolved = resolveRootTypeControl(nextSchema, rootType, { enableEnumType });
    store.replaceSchema(retainRootIdentity(resolved.schema, store.getSnapshot()));
  };

  return (
    <TranslationProvider translation={translation}>
      <SchemaStoreProvider store={store}>
        <EditorRenderersProvider
          defaultRenderers={defaultRenderers as EditorRendererEntry<ReactRenderer>[]}
          renderers={renderers as EditorRendererEntry<ReactRenderer>[] | undefined}
          themePreset={mergedPreset}
          enableEnumType={enableEnumType}
          disabledFieldTypes={disabledFieldTypes}
          hidePropertyMeta={hidePropertyMeta}
          stringFormats={stringFormats}
        >
          <ThemeClassesProvider theme={mergedPreset.classes}>
            <PropertyExpandProvider>
              <JsonSchemaEditorBody
                readOnly={readOnly}
                showJsonEditor={showJsonEditor}
                showFullscreen={showFullscreen}
                tokenStyle={tokenStyle}
                rootClass={rootClass}
                toolbarActions={toolbarActions}
                renderToolbar={renderToolbar}
                renderToolbarStart={renderToolbarStart}
                renderToolbarActions={renderToolbarActions}
                renderToolbarEnd={renderToolbarEnd}
                onJsonPanelChange={handleJsonPanelChange}
              />
            </PropertyExpandProvider>
          </ThemeClassesProvider>
        </EditorRenderersProvider>
      </SchemaStoreProvider>
    </TranslationProvider>
  );
};

export default JsonSchemaEditor;
