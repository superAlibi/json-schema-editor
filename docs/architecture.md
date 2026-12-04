# Architecture Guide

## 1. Monorepo Package Boundaries

```text
packages/
├── core/        # @jse/core   — Zero-framework TypeScript kernel (zod, ajv, ajv-formats)
├── vue/         # @jse/vue    — Vue 3 adapter, UI primitives, --jse-* CSS & Tailwind preset
├── react/       # @jse/react  — Reserved for React 18/19 adapter
└── solid/       # @jse/solid  — Reserved for SolidJS adapter
apps/
└── playground/  # @jse/playground — Interactive Vue 3 + Tailwind v4 demo
```

### Dependency Direction

- `@jse/core` has **no** dependency on Vue, React, Solid, PrimeVue, or DOM APIs.
- Every view package (`@jse/vue`, future `@jse/react`, `@jse/solid`) depends on `@jse/core` via `workspace:*`.
- View packages never share framework runtime state directly; they all bind to the same headless observable `SchemaStore`.

---

## 2. Core State & Anti-Loop Design (`@jse/core`)

`createSchemaStore(initialSchema, options?)` holds an immutable, plain-object `JSONSchema` snapshot (never a deep reactive proxy):

```ts
export interface SchemaStore {
  getSnapshot(): JSONSchema;
  subscribe(listener: (schema: JSONSchema) => void): () => void;
  getAtPath(path: string[]): JSONSchema | undefined;
  getExistingKeys(path: string[]): string[];
  updateProperty(path: string[], propertyName: string, propertySchema: JSONSchema): void;
  deleteProperty(path: string[], propertyName: string): void;
  renameProperty(path: string[], oldName: string, newName: string): boolean;
  setPropertyRequired(path: string[], propertyName: string, required: boolean): void;
  addProperty(path: string[], field: NewField): boolean;
  replaceSchema(newSchema: JSONSchema): void;
}
```

### Safety Invariants
1. **Plain cloned snapshots**: Every mutation clones the root schema immutably so no framework proxy can leak into the store.
2. **Re-entrance guard**: Mutations triggered synchronously inside a subscriber callback are ignored.
3. **Batch rate limit (`MAX_COMMITS_PER_BATCH = 10`)**: Prevents runaway watcher loops in host apps. Therefore, bulk operations (such as importing 50 enum values) MUST use a single atomic `updateProperty` call rather than looping item-by-item.
4. **Collision protection**: `renameProperty` returns `false` and refuses to overwrite if `newName` already exists at the same `path`.
5. **View-layer macrotask emit**: In `@jse/vue`, `JsonSchemaEditor` defers `emit("update:schema", schema)` via `setTimeout(..., 0)` with a `skipNextWatch` flag + structural JSON equality check to break two-way binding cycles.

---

## 3. Enum Mode & `integer` Support

Upstream `jsonschema-builder-vue` omitted `integer` from `TypeDropdown` / `SchemaTypeSelector` and had no dedicated `enum` mode.

`@jse/core` introduces `EditorFieldType = SchemaType | "enum"` alongside helper functions:
- `deriveEditorFieldType(schema, enableEnumType)`:
  - When `enableEnumType` is `true` (default), returns `"enum"` if `Array.isArray(schema.enum)` and the schema does not carry type-specific non-enum constraints (`minLength`, `maxLength`, `pattern`, `format`, `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum`, `multipleOf`), OR if `schema.type === undefined && Array.isArray(schema.enum)`.
  - Otherwise returns the schema's `type` (`"string" | "number" | "integer" | "boolean" | "object" | "array" | "null"`).
- `convertFieldType(currentSchema, nextType)`:
  - Switching to `"enum"` preserves compatible underlying `type` (`"string" | "number" | "integer"`) or defaults to `"string"`, clears non-enum constraints, and initializes `enum: []` (or keeps existing `enum`).
  - Switching away from `"enum"` to a standard type removes `enum` and sets `type: nextType`.
- `EnumEditor.vue` lets users pick the enum's value type (`string` | `number` | `integer` | `mixed`, where `mixed` omits `type`) and delegates editing/importing to `enumInput` (or `DefaultEnumInput`).
- `StringEditor.vue` and `NumberEditor.vue` also wire `enumInput` in their Allowed Values section when a field combines type constraints with `enum`.

---

## 4. Extension Point API

Defined as framework-agnostic contracts in `@jse/core`:

```ts
export interface KeyInputContext {
  modelValue: string;
  path: string[];
  mode: "create" | "rename";
  existingKeys: string[];
  disabled?: boolean;
  placeholder?: string;
  onUpdate: (newKey: string) => void;
  onCommit?: () => void;
  onCancel?: () => void;
}

export interface EnumInputContext {
  values: unknown[];
  valueType: "string" | "number" | "integer" | "boolean" | "mixed";
  path: string[];
  schema: JSONSchema;
  readOnly?: boolean;
  /** Must replace the entire enum array in one atomic store update. */
  onUpdate: (newValues: unknown[] | undefined) => void;
}
```

### Vue Resolution Order

Because JSON Schema trees are arbitrarily nested (objects inside objects/arrays), `@jse/vue` supports both registry injection and scoped slots with clear precedence:

1. **Scoped slot** (`#key-input`, `#enum-input`) passed to `JsonSchemaEditor` / `SchemaVisualEditor` (automatically forwarded into the registry context for nested nodes).
2. **`components` prop / `provideEditorComponents()`** (`{ keyInput, enumInput }`), with every component automatically wrapped in `markRaw()` so Vue never creates reactive component proxies.
3. **Default fallback components** (`DefaultKeyInput.vue` plain text input, `DefaultEnumInput.vue` manual chip/input editor).

---

## 5. Theme System (`--jse-*` + Tailwind CSS)

1. **Token Layer (`@jse/vue/tokens.css`)**:
   Defines semantic variables scoped to `.jse-root` (with `.dark` and `[data-theme="dark"]` variants):
   `--jse-bg`, `--jse-surface`, `--jse-surface-muted`, `--jse-surface-hover`, `--jse-border`, `--jse-border-strong`, `--jse-text`, `--jse-text-muted`, `--jse-primary`, `--jse-primary-hover`, `--jse-primary-fg`, `--jse-danger`, `--jse-danger-soft`, `--jse-ring`, `--jse-radius`, `--jse-radius-sm`, `--jse-font-sans`, `--jse-font-mono`, `--jse-shadow`.
2. **Tailwind v4 Preset (`@jse/vue/tailwind.css`)**:
   Maps `@theme` tokens (`--color-jse-bg`, `--color-jse-primary`, etc.) to `var(--jse-*)` so Tailwind utilities like `bg-jse-surface` or `border-jse-border` work seamlessly.
3. **Slot Class Map (`:theme` prop)**:
   Accepts `Partial<EditorThemeClasses>` (`root`, `header`, `panel`, `row`, `button`, `buttonPrimary`, `input`, `badge`, `chip`, `dialog`) merged with `clsx` + `tailwind-merge`.

---

## 6. Extending to React and SolidJS

Both `packages/react` and `packages/solid` are reserved with identical architectural steps:

### `@jse/react`
- **Store binding**: Wrap `createSchemaStore` with React's `useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)`.
- **Extension registry**: Provide `EditorComponentsContext` (`React.createContext<EditorComponents>`) accepting React components (`React.ComponentType<KeyInputContext>`, `React.ComponentType<EnumInputContext>`).
- **Theming**: Reuse the exact same `--jse-*` CSS variables and `EditorThemeClasses` keys from `@jse/core` (tokens can be extracted to a shared CSS export or copied cleanly).

### `@jse/solid`
- **Store binding**: Bridge `store.subscribe` into `createSignal(store.getSnapshot())` with `onCleanup(unsubscribe)`.
- **Extension registry**: Provide `EditorComponentsContext` via Solid's `createContext` / `useContext` accepting Solid components (`Component<KeyInputContext>`, `Component<EnumInputContext>`).
- **Theming**: Reuse `--jse-*` tokens and `EditorThemeClasses` without any Solid-specific CSS framework lock-in.
