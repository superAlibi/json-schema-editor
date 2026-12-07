# Architecture Guide

This monorepo implements an extensible, framework-agnostic JSON Schema Editor built around two architectural pillars:

1. **Headless core vs. view adapters** (inspired by `gcasotti/jsonschema-builder-vue`'s immutable store invariants, extracted from Vue/PrimeVue).
2. **Strict separation between Data Schema and UI Definition** (inspired by `react-jsonschema-form`'s `schema` + `uiSchema` + `Registry` + `Theme` layering, extended with a **Component-as-Function `propsSchema` closed loop**).

---

## 1. Workspace & Package Topology

```text
jse-monorepo/
├── packages/
│   ├── core/          # @jse/core — Pure JSON Schema domain (ZERO UI/framework deps)
│   ├── ui-schema/     # @jse/ui-schema — Framework-agnostic UI Definition, Registry, propsSchema & decompiler contracts
│   ├── vue/           # @jse/vue — Vue 3 view components, UiSchemaEditor, --jse-* styles, Tailwind preset
│   ├── react/         # (reserved) @jse/react — Future React 18/19 adapter
│   ├── solid/         # (reserved) @jse/solid — Future SolidJS adapter
│   └── themes/        # (reserved) Future third-party UI theme packs (e.g. antd, naive, shadcn)
├── apps/
│   └── playground/    # @jse/playground — Interactive demo (custom widgets, Tailwind themes, propsSchema loop, live form preview)
└── docs/
    └── architecture.md
```

### Dependency Direction (Strictly Acyclic)

```text
@jse/core  (pure JSON Schema: types, operations, store, validation, inference, i18n)
    ▲
    │ (types + validateJson + cn)
@jse/ui-schema  (UiSchema, UiSchemaStore, ComponentDefinition + propsSchema, Registry, ThemePreset, Decompiler)
    ▲
    ├─────────────────┬─────────────────┐
    │                 │                 │
@jse/vue         @jse/react       @jse/solid   (framework bindings, default primitives & fallbacks)
    ▲
    │ (optional)
@jse/theme-*     (override ThemePreset: tokens + Tailwind classes + widgets/templates/fields)
```

---

## 2. Strict Separation: Data Schema vs. UI Definition

A core design rule of this repository is that **editing a JSON Schema** and **defining how UI renders it** are two completely independent layers:

| Layer | Package | Responsibility | Artifact |
| --- | --- | --- | --- |
| **Data Schema Layer** | `@jse/core` | Describes data structure and constraints. UI field types include `string` / `number` / `integer` / `boolean` / `object` / `array` / `null` plus dual-mode **`enum` (labeled Choice oneOf)** and combinators **`oneOf` / `anyOf` / `allOf`**. | Standard JSON Schema (`JSONSchema`) |
| **UI Definition Layer** | `@jse/ui-schema` | Describes which UI component renders a given path, component options (`ui:options`), read-only overrides (`ui:readonly`), and styling (`ui:classNames`). | `EditorUiSchema` |
| **View & Theme Layer** | `@jse/vue`, `@jse/vue-shadcn` (and future `@jse/react` / `@jse/solid` / theme packs) | Binds the headless stores & registries to concrete UI components and CSS tokens. | Framework components + CSS |

- **No cross-pollution**: Data schemas produced by `createSchemaStore` never contain `x-ui-*` or custom rendering noise.
- **Path-only association**: `EditorUiSchema` references fields strictly by schema path segments (e.g. `["country"]`, `["profile", "role"]`, or `"*"` wildcard).
- **Independent stores and editors**:
  - `createSchemaStore(initialSchema)` manages the data schema (edited by `JsonSchemaEditor` / `SchemaVisualEditor`).
  - `createUiSchemaStore(initialUiSchema)` manages the UI definition (edited by `UiSchemaEditor`).

---

## 3. Component-as-Function & The `propsSchema` Closed Loop

Whether implemented in Vue, React, or SolidJS, every UI component behaves like a function:

```text
Component: (InputProps) => UI
```

Because `InputProps` (in our case, the configuration parameters passed via `ui:options`) is itself a structured JSON value, **every registered component can declare its own `propsSchema: JSONSchema`**:

```ts
export interface ComponentDefinition<TComponent = unknown> {
  name: string;
  kind: "widget" | "field" | "template";
  slot?: "keyInput" | "titleInput" | "oneOfInput" | "typeSelector" | string;
  title?: string;
  description?: string;
  /** JSON Schema describing the `ui:options` accepted by this component. */
  propsSchema: JSONSchema;
  /** Default option values conforming to `propsSchema`. */
  defaultOptions?: Record<string, unknown>;
  /** Framework-specific component reference. */
  component: TComponent;
}
```

### How the Closed Loop Works

```text
1. Component declares `propsSchema` (a standard JSON Schema)
        │
        ▼
2. `JsonSchemaEditor` can inspect/edit that `propsSchema` itself
        │
        ▼
3. `UiSchemaEditor` binds the component to a field path in `EditorUiSchema`,
   generates the option configuration form directly from `propsSchema`,
   and validates `ui:options` against `propsSchema` via `@jse/core`'s `validateJson`
        │
        ▼
4. At render time, `KeyInputField` / `EnumInputField` / `TypeSelectField`
   resolves `EditorUiSchema` at the current `path`, looks up the widget in
   the registry, and passes validated `uiOptions` into the component.
```

Everything speaks the same language: **JSON Schema describes business data; `UiSchema` selects components and options; `propsSchema` (also JSON Schema) describes and validates each component's options.**

---

## 4. Decompiling Components & UI Definitions: Storybook Pipeline, Degradation Rules & Borrowing Evaluation

Users often have existing Vue/React/Solid components and want to extract `propsSchema` automatically ("decompile" a component into a schema) or serialize a UI registry into an editable manifest.

### 4.1 Evaluation of Extraction Strategies

| Strategy | How It Works | Pros | Cons / Risks | Verdict |
| --- | --- | --- | --- | --- |
| **1. Explicit `propsSchema` at registration (Primary)** | Component author provides `propsSchema: ObjectJSONSchema` (or converts from Zod) inside `defineComponentDefinition(...)`. | 100% framework-agnostic, works in browser runtime with zero build plugins, supports full JSON Schema constraints (`enum`, `minLength`, `pattern`, `minimum`, `required`, defaults). | Requires writing or generating a schema once per registered widget. | **Primary source of truth (explicit always wins)** |
| **2. Build-time static docgen (`vue-component-meta`, `react-docgen-typescript`, etc.)** | Runs a standalone MIT-licensed AST / TypeScript Language Service extractor at CLI/Vite build time to emit `DocgenPropDescriptor[]` → `docgenPropsToJsonSchema()`. | Preserves TypeScript interfaces, cross-file types, literal unions/enums, JSDoc descriptions, and defaults without hand-authoring boilerplate. | Node/compiler-only (cannot run inside browser runtime); non-JSON types (callbacks, slots, complex generics) must degrade gracefully. | **Recommended auxiliary pipeline (implemented adapter in `@jse/vue`)** |
| **3. Runtime metadata extraction (Fallback)** | Inspects runtime component metadata (e.g. Vue `comp.props` constructor types `String`/`Number`/`Boolean`/`Array`/`Object`, `required`, `default`). | Zero build step; works live in browser & playground for existing Options-API / runtime-props Vue components. | TypeScript-only `defineProps<T>()` loses union/enum/interface detail at runtime; unavailable in modern TS-only React/Solid. | **Optional runtime fallback (implemented in `@jse/vue` as `createVueRuntimePropsExtractor`)** |

### 4.2 How Storybook's Static Analysis Pipeline Works (Source-Verified)

Inspecting `storybookjs/storybook` (v11.x), `vuejs/language-tools`, `vue-styleguidist`, `reactjs/react-docgen`, `styleguidist/react-docgen-typescript`, and `solidjs-community/storybook` reveals a consistent three-stage pipeline:

```text
Source SFC / TSX
  │  1. Build/Server Docgen Plugin (e.g. vue3-vite vue-component-meta plugin)
  │     Runs createVueComponentMetaChecker(tsconfig) -> injects Component.__docgenInfo
  ▼
__docgenInfo (PropertyMeta / DocgenInfo)
  │  2. Framework Renderer extractArgTypes (e.g. code/renderers/vue3/.../extractArgTypes.ts)
  │     Maps PropertyMetaSchema -> SBType (string | number | boolean | enum | array | object | union | other)
  │     and emits StrictArgTypes (table.type, table.defaultValue, type, options)
  ▼
StrictArgTypes
  │  3. Core Enhancer inferControls (code/core/src/preview-api/modules/store/inferControls.ts)
  │     Maps SBType -> Control widget:
  │       string -> text (or color/date via regex matchers)
  │       number -> number | boolean -> boolean
  │       oneOf/literal -> radio (<= 5 values) or select (> 5 values)
  │       array / object -> raw JSON 'object' editor
  │       function / symbol -> null (control disabled)
```

> **2026 Architectural Shift in Storybook**: Official Storybook 10/11 documentation marks builder-side `reactDocgen` / `reactDocgenTypescriptOptions` as **deprecated (scheduled for removal in Storybook 12)** in favor of Storybook's server-side **Component Meta** extractors (`vue-component-meta`, React Component Meta, and Solid Component Meta).

### 4.3 Can We Borrow Storybook's Capabilities? Three-Tier Assessment

All versions, licenses, and exports below were verified directly against each package's `package.json` and source code:

#### Tier 1: Reuse Storybook's Underlying Extraction Libraries as Our Extractor Implementation

| Library | Source Repo & Verified Version | License | Standalone (No Storybook)? | Maintenance Status | Framework Coverage & Limitations |
| --- | --- | --- | --- | --- | --- |
| **`vue-component-meta`** | `vuejs/language-tools` (`packages/component-meta`, `v3.3.14`) | **MIT** | **Yes** (Node/TS API via `@volar/typescript` + `@vue/language-core`) | **Active (Official Vue tooling)** | **Vue 3 (Best choice)**: Full `<script setup lang="ts">`, cross-file imported interfaces, TS enums (v3.3.9+ emits `kind: 'literal'` runtime values), JSDoc tags, events/slots. Heavier startup (TS Language Service). |
| **`vue-docgen-api`** | `vue-styleguidist/vue-styleguidist` (`v4.79.2`) | **MIT** | **Yes** (AST via `@vue/compiler-sfc` + `@babel/parser` + `recast`) | Active (maintenance cadence) | **Vue 2/3**: Lighter & faster than TS Language Service; good for Options API & simple `<script setup>`, weaker on cross-file complex TS generics/intersections. |
| **`react-docgen`** | `reactjs/react-docgen` (`v8.0.4`) | **MIT** | **Yes** (Babel AST via `@babel/core` + `@babel/traverse`) | Active | **React**: Very fast AST extraction; incomplete for cross-file TypeScript interfaces and complex type aliases. |
| **`react-docgen-typescript`** | `styleguidist/react-docgen-typescript` (`v2.4.0`) | **MIT** | **Yes** (TypeScript Compiler API, peer `typescript >= 4.3`) | Slower cadence / older devDeps | **React**: Accurate across files & TS unions, slower on large codebases; being superseded inside Storybook 11+ by internal React Component Meta. |
| **SolidJS (`storybook-solidjs-vite`)** | `solidjs-community/storybook` (`v10.7.2`) | **MIT** | **Not as a standalone docgen lib** | Active (community) | **SolidJS**: v10 dropped `react-docgen-typescript` in favor of an internal TS Language Service extractor ("Solid component-meta") injecting `__docgenInfo`. No dominant standalone `solid-docgen-api` npm package exists yet — a thin TS Compiler API adapter is the cleanest standalone path for `@jse/solid`. |

- **Conclusion (Tier 1)**: **STRONGLY RECOMMENDED (ADOPT)**.
- **Rationale**: Every core extraction library is MIT-licensed and runs completely independently of Storybook with zero runtime footprint in browser bundles. Wrapping them behind `@jse/ui-schema`'s `PropsSchemaExtractor` + `docgenPropsToJsonSchema()` adapter lets `@jse/vue` adopt `vue-component-meta` (plus `createVueRuntimePropsExtractor` for browser zero-build fallback) while keeping `@jse/ui-schema` 100% framework-agnostic.
- **Risks**: TS Language Service extractors (`vue-component-meta`, `react-docgen-typescript`) require Node + `tsconfig.json` (build/CLI step only) and can slow dev startup on huge repos unless cached per file.

#### Tier 2: Use Storybook Itself as This Monorepo's Component Dev & Preview Workbench

- **Conclusion (Tier 2)**: **OPTIONAL / COMPLEMENTARY (Recommended as a dev-only workspace tool when scaling multi-framework packages, NOT required as a runtime dependency)**.
- **Rationale**: Storybook is well suited as an isolated dev/documentation sandbox for `@jse/vue` (and future `@jse/react` / `@jse/solid`) primitives and widgets. Its `argTypes` auto-inference + Controls panel lets maintainers quickly visually inspect props and states.
- **Can Storybook Controls directly validate our `propsSchema`?** **Partially, with important gaps**:
  - Controls verifies basic prop types (`string`, `number`, `boolean`, simple literal/`oneOf` unions) interactively.
  - However, `StrictArgTypes` is a **Storybook-specific UI metadata format, NOT JSON Schema**: it does not enforce JSON Schema validation keywords (`minLength`, `pattern`, `minimum`, `additionalProperties: false`, nested object `required`), and complex `object`/`array` props degrade to raw JSON textareas in Controls.
- **Risks**: Maintaining Storybook configs across Vue + React + Solid adds devDependency weight and Vite/Storybook version coupling; therefore `vitest` + `apps/playground` remain our authoritative verification loop for `propsSchema` validation.

#### Tier 3: Embed Storybook's Runtime or Controls UI Inside Our Product (as UI Definition Live Previewer)

- **Conclusion (Tier 3)**: **STRONGLY NOT RECOMMENDED (REJECT)**.
- **Source-Verified Evidence (`storybook/package.json` v11.1.0-alpha.0 & `@storybook/addon-docs/package.json`)**:
  - **Narrow public API vs. unstable internals**: `storybook`'s public stable entrypoints are limited to `./preview-api`, `./manager-api`, `./theming`, `./test`, `./actions`, `./backgrounds`, `./viewport`, and `./highlight`. Virtually all docgen, component-meta, controls, and docs plumbing lives under **`./internal/*`** (`storybook/internal/docs-tools`, `storybook/internal/component-meta`, `storybook/internal/preview-api`, `storybook/internal/types`, `storybook/internal/components`), explicitly marked internal and unstable across releases.
  - **Heavy React & Architecture Coupling**: Storybook's Manager, Controls panel, and `@storybook/addon-docs/blocks` hard-depend on **React + ReactDOM + Emotion (`@emotion/react`) + MDX (`@mdx-js/react`) + Manager/Preview iframe Channel IPC**. Embedding them inside a Vue or Solid product (or a lightweight headless SDK) drags in a full second UI framework, megabytes of bundle weight, and fragile iframe/channel plumbing.
- **Clear Recommendation**: Build the UI Definition editor and live preview directly on our own **`propsSchema` (JSON Schema) + lightweight native form renderer + `@jse/core`'s `validateJson`** (as implemented in `@jse/vue`'s `UiSchemaEditor` and `apps/playground`'s `LiveFormPreview`). This delivers true JSON Schema validation, zero React lock-in, tiny bundle size, and full multi-framework portability.

### 4.4 Market Landscape: Component Props Extractors & Direct-to-JSON-Schema Tools (Source-Verified)

All versions, licenses, maintenance states, and output formats below were verified directly against each project's `package.json`, README, and commit history (as of Dec 2026):

| Framework / Scope | Tool | Verified Version | License | Maintenance Activity | Output Format | TypeScript Support | Conversion Cost to Our `propsSchema` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Vue** | **`vue-component-meta`** (`vuejs/language-tools`) | `3.3.14` | **MIT** | **Very active** (Official Vue tooling) | Custom `ComponentMeta` / `PropertyMeta` tree (`schema.kind`: `enum`(upstream)/`literal`/`array`/`object`/`event`) | **Full** (Volar + TS Language Service; `<script setup lang="ts">`, cross-file imports, TS enums) | Low–Medium (needs thin mapper `vueComponentMetaToPropsSchema` -> JSON Schema; implemented in `@jse/vue`) |
| **Vue** | **`vue-docgen-api`** (`vue-styleguidist`) | `4.79.2` | **MIT** | Active (maintenance) | Custom `ComponentDoc` JSON | Partial (`@vue/compiler-sfc` + `@babel/parser`; weak on cross-file TS types/generics) | Medium (needs adapter + manual fixes for cross-file types) |
| **React** | **`react-docgen`** (`reactjs/react-docgen`) | `8.0.4` | **MIT** | **Active** | Custom `Documentation` JSON | Partial (Babel AST; fast, but incomplete on cross-file TS interfaces & utility types) | Medium (custom AST -> JSON Schema mapper) |
| **React** | **`react-docgen-typescript`** (`styleguidist`) | `2.4.0` | **MIT** | Slower cadence (peer `ts >= 4.3`) | Custom `ComponentDoc` JSON | **Strong** (TS Compiler API; resolves cross-file interfaces & unions, slower) | Medium (custom `PropItem` -> JSON Schema mapper; deprecated in Storybook 11+ builder path) |
| **SolidJS** | **No mature standalone docgen package** (`storybook-solidjs-vite` `10.7.2` embeds internal `solid-component-meta`) | N/A | MIT (Storybook plugin) | Community (coupled to Storybook) | `__docgenInfo` (Storybook-internal) | Full inside Storybook plugin only | High if trying to extract from Storybook; **use `ts-morph` / TS Compiler API + `ts-json-schema-generator` instead** |
| **Framework-Agnostic (TS -> JSON Schema)** | **`ts-json-schema-generator`** (`vega/ts-json-schema-generator`) | `2.0.0` | **MIT** | **Very active** (Node `>=22`, TS `>=5.9 <7`) | **Standard JSON Schema Draft-07 directly** | **Full** (TS AST + compiler; interfaces, type aliases, generics, literal unions, JSDoc `@minimum`/`@pattern`/`@default`) | **Minimal (near zero)** — directly outputs JSON Schema! Just strip/skip non-JSON callback/slot keys |
| **Framework-Agnostic (TS -> JSON Schema)** | **`typescript-json-schema`** (`YousefED/typescript-json-schema`) | `0.68.0` | **BSD-3-Clause** | **Maintenance mode** (README recommends `ts-json-schema-generator`) | **Standard JSON Schema Draft-07 directly** | Strong (TS `~5.9.3`, type-hierarchy based; weaker on complex type aliases than Vega's generator) | Minimal, but prefer `ts-json-schema-generator` (MIT + actively developed) |
| **Framework-Agnostic (TS AST)** | **`ts-morph`** (`dsherret/ts-morph`) | `28.0.0` | **MIT** | **Very active** (TS `~6.0.2`) | TypeScript AST / Symbol API (not a schema) | **Full** (wraps TS Compiler API) | Foundation tool: locates component props type symbol in Solid/React/TS files for `ts-json-schema-generator` |
| **Web Components** | **`@custom-elements-manifest/analyzer`** (`open-wc/custom-elements-manifest`) | `0.11.0` | **MIT** | Active (`typescript ~5.4.2`) | `custom-elements.json` (CEM v1.0.0, **not** JSON Schema) | Good for Custom Elements / Lit / Stencil; **not** for Vue SFC, React FC, or Solid FC | High for non-WC frameworks (only useful if adding Web Components support) |

#### Which Route Has the Lowest Conversion Cost to Our `propsSchema`?

1. **Direct-to-JSON-Schema Route (`ts-json-schema-generator` v2.0.0, MIT) — Lowest Conversion Cost Overall**:
   - Whenever a widget defines its configurable options as a TypeScript interface/type (e.g. `export interface DictKeyOptions { prefix?: string; catalogGroup: "user" | "commerce" | "geo"; allowCustom?: boolean }`), **`ts-json-schema-generator`** emits a ready-to-use **JSON Schema Draft-07** directly, including JSDoc constraints (`@minLength`, `@pattern`, `@minimum`, `@default`, `@description`) — **zero intermediate docgen-to-JSON-Schema translation needed**, and **100% framework-agnostic** across React, Solid, and Vue!
   - Caveat: If pointed at raw component props containing framework callbacks (`onUpdate: () => void`) or `JSX.Element`/`VNode`, those non-JSON fields must be excluded (e.g. via `@ignore` JSDoc tag or a thin post-filter / `Omit<Props, ContextKeys>`).
2. **Per-Framework Recommended Extractor Matrix**:
   - **Vue (`@jse/vue`)**:
     - *Primary*: Explicit `propsSchema` (or `ts-json-schema-generator` on exported `UiOptions` TS interface).
     - *SFC Extraction*: **`vue-component-meta`** (`v3.3.14`, MIT) via our `vueComponentMetaToPropsSchema()` adapter (handles `.vue` `<script setup lang="ts">` `defineProps<T>()` + `withDefaults()`).
     - *Zero-build Browser Fallback*: `createVueRuntimePropsExtractor()` (implemented in `@jse/vue`).
   - **React (`@jse/react`)**:
     - *Primary*: **`ts-json-schema-generator`** on exported `Props` / `UiOptions` interface (lowest conversion cost).
     - *Fallback for inline/non-exported FC props*: **`react-docgen-typescript`** (`v2.4.0`, MIT) or `ts-morph` + `ts-json-schema-generator`.
   - **SolidJS (`@jse/solid`)** *(no mature standalone docgen tool today)*:
     - *Self-built lightweight extractor*: Use **`ts-morph` (v28.0.0, MIT)** (or raw TS Compiler API) to resolve the first parameter type of `Component<P>` / `(props: P) => JSX.Element`, then feed that type directly into **`ts-json-schema-generator`** to emit JSON Schema.
   - **Web Components (optional future)**: `@custom-elements-manifest/analyzer` (`v0.11.0`, MIT) with a CEM-attributes-to-JSON-Schema adapter.

### 4.5 Degradation Rules for Non-JSON-Schema Types (`docgenPropsToJsonSchema`)

Static and runtime component props frequently include TypeScript/framework constructs that have no direct JSON Schema equivalent. `@jse/ui-schema`'s `docgenPropsToJsonSchema()` enforces deterministic degradation and emits structured `PropsSchemaDiagnostic` entries:

| Source Component Prop Type | Emitted JSON Schema | Diagnostic Code | Handling Policy |
| --- | --- | --- | --- |
| `string`, `number`, `integer`, `boolean` | `{ type: "..." }` (+ `default`, `description`) | *(none)* | Direct mapping; optional when `defaultValue` exists. |
| Literal union / TS enum (e.g. `"a" \| "b"`) | `{ type: "string", oneOf: [{ const: "a", title: "a" }, { const: "b", title: "b" }] }` | *(none)* | Preserves literal values as labeled oneOf branches (mirrors `vue-component-meta` `kind: "literal"`). |
| Typed array / nested interface | `{ type: "array", items: ... }` / `{ type: "object", properties: ... }` | *(none)* | Recursive conversion. |
| Callbacks / functions (`(v: string) => void`) | **Omitted** | `skipped-function` | Functions are runtime behavior, not serializable `ui:options` JSON (mirrors Storybook `inferControls` returning `null`). |
| Slots / VNodes / Renderables (`VNode`, `ReactNode`) | **Omitted** | `skipped-slot` | Structural render props are managed by registry/templates, not JSON options. |
| Internal/context props (`modelValue`, `onUpdate`, `$attrs`) | **Omitted** | `skipped-internal` | Filtered out so `propsSchema` only exposes author-configurable `ui:options`. |
| Mixed unions (e.g. `string \| number`) | `{ oneOf: [{ type: "string" }, { type: "number" }] }` | `union-degraded` | Emits `oneOf` for JSON-compatible branches; drops function branches. |
| Complex generics / intersections (`Record<K, Promise<T>>`) | `{ description: "Unmapped type: ..." }` (unconstrained) | `generic-erased` / `opaque-type` | Safe fallback; author can refine via explicit `propsSchema`. |

**Precedence Rule (`mergePropsSchemas(extracted, explicit)`)**: Explicit hand-authored `propsSchema` **always overrides** extracted metadata property-by-property, allowing teams to bootstrap quickly with docgen while retaining full control over validation rules (`pattern`, `minLength`, `minimum`, `oneOf`).

### 4.6 Decompilation & Adapter Interfaces in `@jse/ui-schema`

1. **`PropsSchemaExtractor<TComponent>`**: Framework-agnostic adapter contract (`extractPropsSchema(component): PropsSchemaExtractionResult | null`), paired with `docgenPropsToJsonSchema()` and `mergePropsSchemas(extracted, explicit)`.
2. **`decompileToManifest()`**: Strips framework-specific component references from `ComponentRegistry` and emits a pure-JSON `ComponentManifestItem[]` (`name`, `kind`, `slot`, `title`, `description`, `propsSchema`, `defaultOptions`), safe to serialize or consume in remote builders.
3. **`decompileUiSchemaToEntries(uiSchema)` / `compileEntriesToUiSchema(entries)`**: Lossless round-trip between nested `EditorUiSchema` trees and flat path-table rows for visual editing.

---

## 5. Absorbing `react-jsonschema-form` (RJSF) Architecture & Key Differences

### What We Adopted from RJSF

1. **Layered Monorepo Separation**: Mirrors RJSF's split between `@rjsf/utils` + `@rjsf/validator-*` + `@rjsf/core` + theme packs (`@rjsf/antd`, `@rjsf/mui`, `@rjsf/shadcn`).
   - `@jse/core` includes a pluggable `SchemaValidator` interface (defaulting to `createAjvValidator()`), so alternative validators (e.g. Cloudflare Workers validator or Zod-only) can be swapped in cleanly.
2. **Unified Registry (`widgets` / `templates` / `fields`)**:
   - `widgets`: leaf controls (`keyInput`, `titleInput`, `oneOfInput`, `typeSelector`, plus arbitrary named widgets referenced by `editorUiSchema`).
   - `fields`: type-level editors (`string`, `number`, `integer`, `boolean`, `enum` Choice, combinator `oneOf`/`anyOf`/`allOf`, `object`, `array`).
   - `templates`: structural layouts (`propertyRow`, `fieldList`).
3. **Path-Scoped `editorUiSchema` with Cascading Resolution**:
   - Supports `ui:keyWidget`, `ui:titleWidget`, `ui:oneOfWidget`, `ui:typeWidget`, `ui:readonly`, `ui:placeholder`, `ui:classNames`, `ui:options`, and `ui:globalOptions`, plus `"*"` wildcard branches.
   - Resolution order for any widget slot:
     1. Scoped slot (`#key-input`, `#title-input`, `#oneof-input`) — Vue convenience
     2. Path-level `editorUiSchema` (`ui:keyWidget` / `ui:titleWidget` / `ui:oneOfWidget` / `ui:typeWidget`)
     3. Shorthand `:components` prop (`{ keyInput, titleInput, oneOfInput, typeSelector }`)
     4. Global `:registry` (`widgets`)
     5. Theme preset (`themePreset.registry.widgets`) — e.g. `@jse/vue-shadcn`'s `shadcnEditorTheme`
     6. Built-in fallbacks (`DefaultKeyInput`, `DefaultTitleInput`, `DefaultOneOfInput`, `TypeDropdown`)
4. **Composable Theme Packs (`EditorThemePreset`)**:
   - Bundles CSS `--jse-*` tokens, Tailwind slot classes (`EditorThemeClasses`), and optional `registry` overrides in one portable object.

### Key Differences from RJSF (and Playground Trade-Off)

| Aspect | `react-jsonschema-form` (RJSF) | This Monorepo (`@jse/*`) |
| --- | --- | --- |
| **Primary Goal** | Render a data-entry **form** from a JSON Schema and output **JSON data**. | Visually **author/edit the JSON Schema itself** and output **JSON Schema**. |
| **Role of `uiSchema`** | Controls how each *data field* renders in the end-user form. | Controls how each *schema node's editor controls* (key picker, title input, oneOf importer, type selector) render in the schema builder. |
| **Live Form Preview Trade-Off** | N/A (RJSF *is* the form renderer). | In `apps/playground`, we include a lightweight, zero-dependency `LiveFormPreview.vue` component that renders a form from the edited schema and validates the resulting JSON data with `@jse/core`'s `validateJson`. We intentionally avoid pulling in `@rjsf/core` + React runtime into the Vue playground to keep dependencies minimal; production apps needing full Draft-07/2020-12 form rendering (`oneOf`, `dependencies`, `$ref`) can pair the schema produced by `@jse/*` directly with RJSF or JSON Forms. |

---

## 6. Critical Vue / Store Invariants Preserved

1. **Automatic `markRaw()` for Injected Components**: Every component supplied via `:components`, `:registry`, `:theme-preset`, or inline inside `:editor-ui-schema` is automatically wrapped with `markRaw()` inside `provideEditorComponents()`, preventing Vue reactive proxy overhead and console warnings.
2. **Atomic Batch Choice Updates**: Both `DefaultOneOfInput` and custom `oneOfInput` widgets invoke `onUpdate(newOptions)` with the complete labeled-choice array, executing a **single** `store.updateProperty(...)` commit. This prevents hitting the store's anti-loop rate limiter (`maxCommitsPerBatch = 10`) when importing 20–500+ dictionary values.
3. **Dual-mode + Integer**: `EditorFieldType = SchemaType | "enum" | "oneOf" | "anyOf" | "allOf"`. UI `enum` is product Choice (labeled `oneOf`); UI combinators share `CombinatorEditor`. Gate Choice with `enableEnumType` (default `true`). Type dropdown also exposes `integer`.
4. **Property row key + title**: Inline rename and `schema.title` editing (jsonschema-builder-vue style), both routed through `keyInput` / `titleInput` extension points.
5. **No PrimeVue / No Monaco Required**: `@jse/vue` ships dependency-free accessible primitives (`JseButton`, `JseInput`, `JseNumberInput`, `JseSelect`, `JseSwitch`, `JseBadge`, `JseChip`, `JseDialog`) styled via `--jse-*` tokens, plus a built-in editable JSON source panel. Optional `@jse/vue-shadcn` verifies custom key/title widgets.

For the jsonjoy-builder alignment backlog (P0 dual-mode closed; `$ref` / Monaco still open), see [`jsonjoy-builder-gap.md`](./jsonjoy-builder-gap.md).

---

## 7. Theming System (`--jse-*` + Tailwind CSS v4)

Three progressive customization levels:

1. **Plain CSS Variables (`@jse/vue/tokens.css`)**: Override `--jse-bg`, `--jse-fg`, `--jse-border`, `--jse-accent`, `--jse-danger`, `--jse-radius-*`, or toggle `.dark` / `[data-theme="dark"]`. Zero Tailwind required.
2. **Tailwind CSS v4 Preset (`@jse/vue/tailwind.css`)**: Maps `--color-jse-*` into Tailwind's `@theme` block so consumers can write `bg-jse-accent`, `border-jse-border`, etc., and pass `:theme="{ root: 'rounded-2xl shadow-lg', header: 'bg-indigo-50' }"` (merged safely with `tailwind-merge`).
3. **Full RJSF-style Theme Pack (`:theme-preset`)**: Pass an `EditorThemePreset<Component>` combining `tokens`, `classes`, and custom `registry` widgets/templates/fields (including `@jse/vue-shadcn`'s `shadcnEditorTheme`).

---

## 8. Extending to React (`@jse/react`) and SolidJS (`@jse/solid`)

Because both `@jse/core` and `@jse/ui-schema` are 100% framework-agnostic:

### React Adapter (`packages/react`)

- **Store binding**: Wrap `createSchemaStore` and `createUiSchemaStore` with React 18+ `useSyncExternalStore(store.subscribe, store.getSnapshot)`.
- **UI Registry & `editorUiSchema`**: Provide `EditorRegistry<React.ComponentType<any>>` and `EditorUiSchema<React.ComponentType<any>>` via `React.createContext`. Call `resolveUiSchemaAtPath`, `resolveWidgetRef`, `mergeEditorRegistries`, and `validateUiSchemaOptions` directly from `@jse/ui-schema`.
- **Decompiler**: Optionally implement `PropsSchemaExtractor<React.ComponentType>` backed by `react-docgen-typescript` at build time (still preferring explicit `propsSchema`).
- **Styles**: Reuse the exact same `--jse-*` CSS variables and Tailwind preset.

### SolidJS Adapter (`packages/solid`)

- **Store binding**: Wrap `createSchemaStore` and `createUiSchemaStore` with `createSignal` + `store.subscribe(...)` + `onCleanup(unsubscribe)`.
- **UI Registry & `editorUiSchema`**: Provide `EditorRegistry<Component<any>>` and `EditorUiSchema<Component<any>>` via `createContext` / `useContext`, rendering resolved widgets with `<Dynamic component={resolvedWidget()} {...ctx} />`.
- **Styles**: Reuse the exact same `--jse-*` CSS variables and Tailwind preset.
