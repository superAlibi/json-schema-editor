import {
  buildValidationTree,
  type EditorFieldType,
  getRootType,
  getSchemaDescription,
  getSchemaTitle,
  isObjectSchema,
  type JSONSchema,
  type ObjectJSONSchema,
  type StringFormatsConfig,
} from "@jse-editor/core";
import {
  type EditorRendererEntry,
  type EditorThemeClasses,
  type EditorThemePreset,
  mergeThemePresets,
} from "@jse-editor/ui-schema";
import { Maximize2, Minimize2, Plus } from "lucide-react";
import {
  type ComponentType,
  type CSSProperties,
  type FC,
  useMemo,
  useRef,
} from "react";
import {
  type AddFieldButtonHandle,
  useAddFieldButton,
} from "../../chrome.tsx";
import {
  EditorRenderersProvider,
  type ReactRenderer,
  useEditorRenderers,
} from "../../hooks/useEditorRenderers.ts";
import { PropertyExpandProvider } from "../../hooks/usePropertyExpand.ts";
import {
  SchemaStoreProvider,
  useControlledSchemaStore,
  useOptionalSchemaStore,
  useSchemaSnapshot,
  useSchemaStore,
  type ReactSchemaStore,
} from "../../hooks/useSchemaStore.ts";
import {
  mergeThemeClass,
  ThemeClassesProvider,
  useThemeClasses,
} from "../../hooks/useThemeClasses.ts";
import { useTranslation } from "../../hooks/useTranslation.ts";
import type {
  VisualToolbarActionHandlers,
  VisualToolbarRenderProp,
  VisualToolbarSlotProps,
} from "../../visualToolbar.ts";
import { TypeSelectField } from "../fallbacks/TypeSelectField.tsx";
import { RootSchemaMeta } from "./RootSchemaMeta.tsx";
import { SchemaFieldList } from "./SchemaFieldList.tsx";
import { TypeEditor } from "./TypeEditor.tsx";

export type SchemaVisualEditorProps = {
  schema?: JSONSchema;
  /** Controlled root schema type — see `JsonSchemaEditor` / ADR-0006. */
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
  /**
   * Optional shell title shown in the visual toolbar (e.g. from `JsonSchemaEditor`).
   * Merges the former outer editor header into the left visual toolbar only.
   */
  shellTitle?: string;
  /** Show fullscreen toggle in the visual toolbar (driven by parent shell). */
  showFullscreenToggle?: boolean;
  /** Current fullscreen state for the shell toggle icon. */
  fullscreen?: boolean;
  /**
   * Optional overrides for toolbar actions (添加字段 / 修改分组 / 全屏).
   * Omitted handlers keep built-in behavior. See ADR-0010.
   */
  toolbarActions?: VisualToolbarActionHandlers;
  /** Replace the entire visual toolbar inner content. */
  renderToolbar?: VisualToolbarRenderProp;
  /** Appended in the leading row after title / type controls. */
  renderToolbarStart?: VisualToolbarRenderProp;
  /** Replace default trailing actions (add field + fullscreen). */
  renderToolbarActions?: VisualToolbarRenderProp;
  /** Appended after trailing actions. */
  renderToolbarEnd?: VisualToolbarRenderProp;
  readOnly?: boolean;
  /**
   * Lowest-rank built-in entries. Theme packs pass their set; nested under
   * `JsonSchemaEditor` the parent registry already has defaults.
   */
  defaultRenderers?: EditorRendererEntry<ComponentType<any>>[];
  renderers?: EditorRendererEntry<ComponentType<any>>[];
  theme?: EditorThemeClasses;
  themePreset?: EditorThemePreset<ComponentType<any>>;
  enableEnumType?: boolean;
  disabledFieldTypes?: EditorFieldType[];
  hidePropertyMeta?: boolean;
  /** See `JsonSchemaEditor` — string appends; array replaces built-ins. */
  stringFormats?: StringFormatsConfig;
  onSchemaChange?: (schema: JSONSchema) => void;
  onRootTypeChange?: (rootType: EditorFieldType) => void;
  onToggleFullscreen?: () => void;
};

const SchemaVisualEditorInner: FC<{
  readOnly: boolean;
  tokenStyle: CSSProperties;
  theme: EditorThemeClasses;
  shellTitle?: string;
  showFullscreenToggle?: boolean;
  fullscreen?: boolean;
  onToggleFullscreen?: () => void;
  toolbarActions?: VisualToolbarActionHandlers;
  renderToolbar?: VisualToolbarRenderProp;
  renderToolbarStart?: VisualToolbarRenderProp;
  renderToolbarActions?: VisualToolbarRenderProp;
  renderToolbarEnd?: VisualToolbarRenderProp;
}> = ({
  readOnly,
  tokenStyle,
  theme,
  shellTitle,
  showFullscreenToggle = false,
  fullscreen = false,
  onToggleFullscreen,
  toolbarActions,
  renderToolbar,
  renderToolbarStart,
  renderToolbarActions,
  renderToolbarEnd,
}) => {
  const t = useTranslation();
  const store = useSchemaStore();
  const snapshot = useSchemaSnapshot();
  const registry = useEditorRenderers();
  const AddFieldButton = useAddFieldButton();
  const addFieldButtonRef = useRef<AddFieldButtonHandle | null>(null);

  const rootFieldType = getRootType(snapshot, registry.enableEnumType);
  const isObjectRoot = rootFieldType === "object";
  const canAddField = !readOnly && isObjectRoot;

  const hasFields =
    isObjectSchema(snapshot) &&
    snapshot.properties !== undefined &&
    Object.keys(snapshot.properties).length > 0;

  const validationTree = useMemo(() => buildValidationTree(snapshot, t), [snapshot, t]);

  const handleRootSchemaChange = (next: ObjectJSONSchema) => {
    // Preserve root identity owned by RootSchemaMeta while type panels mutate constraints.
    const currentTitle = getSchemaTitle(snapshot);
    const currentDescription = getSchemaDescription(snapshot);
    const merged: ObjectJSONSchema = { ...next };
    if (currentTitle) {
      merged.title = currentTitle;
    } else {
      delete merged.title;
    }
    if (currentDescription) {
      merged.description = currentDescription;
    } else {
      delete merged.description;
    }
    store.replaceSchema(merged);
  };

  const resolvedActions = {
    addField: () => {
      if (toolbarActions?.addField) {
        toolbarActions.addField();
        return;
      }
      addFieldButtonRef.current?.open();
    },
    changeGroup: (nextType: EditorFieldType) => {
      if (toolbarActions?.changeGroup) {
        toolbarActions.changeGroup(nextType);
        return;
      }
      store.setRootType(nextType, { enableEnumType: registry.enableEnumType });
    },
    toggleFullscreen: () => {
      if (toolbarActions?.toggleFullscreen) {
        toolbarActions.toggleFullscreen();
        return;
      }
      onToggleFullscreen?.();
    },
  };

  const toolbarSlotProps: VisualToolbarSlotProps = {
    actions: resolvedActions,
    state: {
      rootType: rootFieldType,
      readOnly,
      fullscreen,
      showFullscreenToggle,
      canAddField,
      shellTitle,
    },
    components: {
      AddFieldButton: AddFieldButton ?? null,
    },
  };

  const defaultTrailingActions = (
    <>
      {toolbarActions?.addField && canAddField ? (
        <button
          type="button"
          className="jse-btn jse-btn-primary jse-btn-sm"
          data-jse-add-field-trigger=""
          onClick={resolvedActions.addField}
        >
          <Plus size={14} aria-hidden="true" />
          <span>{t.fieldAddNewButton}</span>
        </button>
      ) : null}
      {!toolbarActions?.addField && canAddField && AddFieldButton ? (
        <AddFieldButton ref={addFieldButtonRef} path={[]} />
      ) : null}
      {showFullscreenToggle ? (
        <button
          type="button"
          className="jse-btn jse-btn-ghost jse-btn-icon"
          aria-label={t.schemaEditorToggleFullscreen}
          data-jse-fullscreen-toggle=""
          onClick={resolvedActions.toggleFullscreen}
        >
          {fullscreen ? (
            <Minimize2 size={15} aria-hidden="true" />
          ) : (
            <Maximize2 size={15} aria-hidden="true" />
          )}
        </button>
      ) : null}
    </>
  );

  const defaultToolbar = (
    <>
      <div className="jse-row-gap">
        {shellTitle ? (
          <span className="jse-title" data-jse-shell-title="">
            {shellTitle}
          </span>
        ) : null}
        {shellTitle && readOnly ? <span className="jse-badge jse-badge-null">RO</span> : null}
        <div data-jse-root-type-select="">
          <TypeSelectField
            readOnly={readOnly}
            path={[]}
            modelValue={rootFieldType}
            schema={snapshot}
            onUpdateModelValue={resolvedActions.changeGroup}
          />
        </div>
        {!readOnly && isObjectRoot && !hasFields ? (
          <span className="jse-muted">{t.visualEditorNoFieldsHint2}</span>
        ) : null}
        {renderToolbarStart?.(toolbarSlotProps)}
      </div>
      <div className="jse-row-gap">
        {renderToolbarActions
          ? renderToolbarActions(toolbarSlotProps)
          : defaultTrailingActions}
        {renderToolbarEnd?.(toolbarSlotProps)}
      </div>
    </>
  );

  return (
    <div className={mergeThemeClass("jse-visual-panel", theme.panel)} style={tokenStyle}>
      <div className={mergeThemeClass("jse-toolbar", theme.header)} data-jse-visual-toolbar="">
        {renderToolbar ? renderToolbar(toolbarSlotProps) : defaultToolbar}
      </div>

      <div className="jse-visual-body">
        <RootSchemaMeta schema={snapshot} readOnly={readOnly} />
        {isObjectRoot ? (
          !hasFields ? (
            <div className="jse-empty">
              <p className="jse-empty-title">{t.visualEditorNoFieldsHint1}</p>
              <p className="jse-empty-hint">{t.visualEditorNoFieldsHint2}</p>
              {!readOnly && AddFieldButton ? (
                <AddFieldButton path={[]} variant="primary" />
              ) : null}
            </div>
          ) : (
            <SchemaFieldList readOnly={readOnly} validationNode={validationTree} />
          )
        ) : (
          <div data-jse-root-type-editor="">
            <TypeEditor
              readOnly={readOnly}
              schema={snapshot}
              path={[]}
              validationNode={validationTree}
              depth={0}
              onChange={handleRootSchemaChange}
            />
          </div>
        )}
      </div>
    </div>
  );
};

const SchemaVisualEditorTree: FC<
  SchemaVisualEditorProps & { store?: ReactSchemaStore }
> = ({
  readOnly = false,
  shellTitle,
  showFullscreenToggle,
  fullscreen,
  onToggleFullscreen,
  toolbarActions,
  renderToolbar,
  renderToolbarStart,
  renderToolbarActions,
  renderToolbarEnd,
  defaultRenderers = [],
  renderers,
  theme,
  themePreset,
  enableEnumType,
  disabledFieldTypes,
  hidePropertyMeta,
  stringFormats,
  store,
}) => {
  const mergedPreset = useMemo(
    () =>
      mergeThemePresets<ReactRenderer>(
        themePreset as EditorThemePreset<ReactRenderer> | undefined,
        theme ? { classes: theme } : undefined,
      ),
    [themePreset, theme],
  );

  const parentTheme = useThemeClasses();
  const resolvedTheme = useMemo<EditorThemeClasses>(
    () => ({
      ...parentTheme,
      ...(mergedPreset.classes ?? {}),
    }),
    [parentTheme, mergedPreset.classes],
  );

  const shouldProvideTheme = theme !== undefined || themePreset?.classes !== undefined;
  const tokenStyle = (mergedPreset.tokens ?? {}) as CSSProperties;

  const inner = (
    <SchemaVisualEditorInner
      readOnly={readOnly}
      tokenStyle={tokenStyle}
      theme={resolvedTheme}
      shellTitle={shellTitle}
      showFullscreenToggle={showFullscreenToggle}
      fullscreen={fullscreen}
      onToggleFullscreen={onToggleFullscreen}
      toolbarActions={toolbarActions}
      renderToolbar={renderToolbar}
      renderToolbarStart={renderToolbarStart}
      renderToolbarActions={renderToolbarActions}
      renderToolbarEnd={renderToolbarEnd}
    />
  );

  const content = (
    <EditorRenderersProvider
      defaultRenderers={defaultRenderers as EditorRendererEntry<ReactRenderer>[]}
      renderers={renderers as EditorRendererEntry<ReactRenderer>[] | undefined}
      themePreset={mergedPreset}
      enableEnumType={enableEnumType}
      disabledFieldTypes={disabledFieldTypes}
      hidePropertyMeta={hidePropertyMeta}
      stringFormats={stringFormats}
    >
      <PropertyExpandProvider>
        {shouldProvideTheme ? (
          <ThemeClassesProvider theme={resolvedTheme}>{inner}</ThemeClassesProvider>
        ) : (
          inner
        )}
      </PropertyExpandProvider>
    </EditorRenderersProvider>
  );

  if (store) {
    return <SchemaStoreProvider store={store}>{content}</SchemaStoreProvider>;
  }

  return content;
};

const SchemaVisualEditorStandalone: FC<SchemaVisualEditorProps> = (props) => {
  const store = useControlledSchemaStore(props.schema ?? { type: "object", properties: {} }, {
    rootType: props.rootType,
    title: props.title,
    description: props.description,
    enableEnumType: props.enableEnumType,
    onSchemaChange: props.onSchemaChange,
    onRootTypeChange: props.onRootTypeChange,
  });
  return <SchemaVisualEditorTree {...props} store={store} />;
};

export const SchemaVisualEditor: FC<SchemaVisualEditorProps> = (props) => {
  const injectedStore = useOptionalSchemaStore();
  const useStandalone = !injectedStore || props.schema !== undefined;

  if (useStandalone) {
    return <SchemaVisualEditorStandalone {...props} />;
  }

  return <SchemaVisualEditorTree {...props} />;
};

export default SchemaVisualEditor;
