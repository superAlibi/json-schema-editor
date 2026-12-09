import {
  buildValidationTree,
  type EditorFieldType,
  isObjectSchema,
  type JSONSchema,
  type StringFormatsConfig,
} from "@jse/core";
import {
  type EditorRendererEntry,
  type EditorThemeClasses,
  type EditorThemePreset,
  mergeThemePresets,
} from "@jse/ui-schema";
import { type ComponentType, type CSSProperties, type FC, useMemo } from "react";
import {
  EditorRenderersProvider,
  type ReactRenderer,
} from "../../hooks/useEditorRenderers.ts";
import { PropertyExpandProvider } from "../../hooks/usePropertyExpand.ts";
import {
  type ReactSchemaStore,
  SchemaStoreProvider,
  useControlledSchemaStore,
  useOptionalSchemaStore,
  useSchemaSnapshot,
} from "../../hooks/useSchemaStore.ts";
import {
  mergeThemeClass,
  ThemeClassesProvider,
  useThemeClasses,
} from "../../hooks/useThemeClasses.ts";
import { useTranslation } from "../../hooks/useTranslation.ts";
import { createDefaultEditorRenderers } from "../../renderers/defaultRenderers.ts";
import { AddFieldButton } from "./AddFieldButton.tsx";
import { SchemaFieldList } from "./SchemaFieldList.tsx";

export type SchemaVisualEditorProps = {
  schema?: JSONSchema;
  readOnly?: boolean;
  renderers?: EditorRendererEntry<ComponentType<any>>[];
  theme?: EditorThemeClasses;
  themePreset?: EditorThemePreset<ComponentType<any>>;
  enableEnumType?: boolean;
  disabledFieldTypes?: EditorFieldType[];
  hidePropertyMeta?: boolean;
  /** See `JsonSchemaEditor` — string appends; array replaces built-ins. */
  stringFormats?: StringFormatsConfig;
  onSchemaChange?: (schema: JSONSchema) => void;
};

const SchemaVisualEditorInner: FC<{
  readOnly: boolean;
  tokenStyle: CSSProperties;
  theme: EditorThemeClasses;
}> = ({ readOnly, tokenStyle, theme }) => {
  const t = useTranslation();
  const snapshot = useSchemaSnapshot();

  const hasFields =
    isObjectSchema(snapshot) &&
    snapshot.properties !== undefined &&
    Object.keys(snapshot.properties).length > 0;

  const validationTree = useMemo(() => buildValidationTree(snapshot, t), [snapshot, t]);

  return (
    <div className={mergeThemeClass("jse-visual-panel", theme.panel)} style={tokenStyle}>
      <div className={mergeThemeClass("jse-toolbar", theme.header)}>
        <div className="jse-row-gap">
          <span className="jse-title">{t.schemaEditorEditModeVisual}</span>
          {!readOnly && !hasFields ? (
            <span className="jse-muted">{t.visualEditorNoFieldsHint2}</span>
          ) : null}
        </div>
        {!readOnly ? <AddFieldButton path={[]} /> : null}
      </div>

      <div className="jse-visual-body">
        {!hasFields ? (
          <div className="jse-empty">
            <p className="jse-empty-title">{t.visualEditorNoFieldsHint1}</p>
            <p className="jse-empty-hint">{t.visualEditorNoFieldsHint2}</p>
            {!readOnly ? <AddFieldButton path={[]} variant="primary" /> : null}
          </div>
        ) : (
          <SchemaFieldList readOnly={readOnly} validationNode={validationTree} />
        )}
      </div>
    </div>
  );
};

const SchemaVisualEditorTree: FC<
  SchemaVisualEditorProps & { store?: ReactSchemaStore }
> = ({
  readOnly = false,
  renderers,
  theme,
  themePreset,
  enableEnumType,
  disabledFieldTypes,
  hidePropertyMeta,
  stringFormats,
  store,
}) => {
  const defaultRenderers = useMemo(() => createDefaultEditorRenderers(), []);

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
      defaultRenderers={defaultRenderers}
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
  const store = useControlledSchemaStore(
    props.schema ?? { type: "object", properties: {} },
    props.onSchemaChange,
  );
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
