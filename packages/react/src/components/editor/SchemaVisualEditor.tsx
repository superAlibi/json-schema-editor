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
import { type ComponentType, type CSSProperties, type FC, useMemo } from "react";
import { useAddFieldButton } from "../../chrome.tsx";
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
};

const SchemaVisualEditorInner: FC<{
  readOnly: boolean;
  tokenStyle: CSSProperties;
  theme: EditorThemeClasses;
}> = ({ readOnly, tokenStyle, theme }) => {
  const t = useTranslation();
  const store = useSchemaStore();
  const snapshot = useSchemaSnapshot();
  const registry = useEditorRenderers();
  const AddFieldButton = useAddFieldButton();

  const rootFieldType = getRootType(snapshot, registry.enableEnumType);
  const isObjectRoot = rootFieldType === "object";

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

  const handleRootTypeChange = (nextType: EditorFieldType) => {
    store.setRootType(nextType, { enableEnumType: registry.enableEnumType });
  };

  return (
    <div className={mergeThemeClass("jse-visual-panel", theme.panel)} style={tokenStyle}>
      <div className={mergeThemeClass("jse-toolbar", theme.header)}>
        <div className="jse-row-gap">
          <div data-jse-root-type-select="">
            <TypeSelectField
              readOnly={readOnly}
              path={[]}
              modelValue={rootFieldType}
              schema={snapshot}
              onUpdateModelValue={handleRootTypeChange}
            />
          </div>
          {!readOnly && isObjectRoot && !hasFields ? (
            <span className="jse-muted">{t.visualEditorNoFieldsHint2}</span>
          ) : null}
        </div>
        {!readOnly && isObjectRoot && AddFieldButton ? <AddFieldButton path={[]} /> : null}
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
          <ThemeClassesProvider theme={resolvedTheme}>
            <SchemaVisualEditorInner
              readOnly={readOnly}
              tokenStyle={tokenStyle}
              theme={resolvedTheme}
            />
          </ThemeClassesProvider>
        ) : (
          <SchemaVisualEditorInner
            readOnly={readOnly}
            tokenStyle={tokenStyle}
            theme={resolvedTheme}
          />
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
