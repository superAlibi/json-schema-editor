# `@jse/playground`

Interactive demos for `@jse/vue` + `@jse/vue-shadcn` + `@jse/vue-nuxtui`: themes, custom renderer registration, and live form preview.

Each page is a **standalone third-party-style example**: its own sample data, renderer registration, and copy. Pages do not share editor state.

**Integration posture (intentional):** custom widgets own their state and parameters in the host page; the framework only **provide/inject**s render context at paint time. Form UI Schema / `propsSchema` meta-editing is out of scope for this repo (the old `/ui-loop` page was removed). See [`docs/usage.md` §4.6](../../docs/usage.md).

## Run

From the monorepo root:

```bash
pnpm install
pnpm --filter @jse/playground dev --host 0.0.0.0 --port 5173
# or: pnpm dev
```

Open `http://127.0.0.1:5173/` (or the printed Network URL).

## File-based routes

Uses Vue Router 5's built-in file routing (`vue-router/vite`). Add a page under `src/pages/` and the path follows the filename:

| File | Path | What it demos |
| --- | --- | --- |
| `src/pages/index.vue` | `/` → redirects to `/schema` | — |
| `src/pages/schema.vue` | `/schema` | Default data schema editor (infer / validate) |
| `src/pages/key-input.vue` | `/key-input` | Custom `keyInput` slot (`DictKeySelect`) |
| `src/pages/title-input.vue` | `/title-input` | Custom `titleInput` slot (`CatalogTitleInput`) |
| `src/pages/type-selector.vue` | `/type-selector` | Custom `typeSelector` slot (`PillTypeSelector`) |
| `src/pages/required-toggle.vue` | `/required-toggle` | Custom `requiredToggle` slot (`ChipRequiredToggle`) |
| `src/pages/delete-button.vue` | `/delete-button` | Custom `deleteButton` slot (`TextDeleteButton`) |
| `src/pages/expand-symbol.vue` | `/expand-symbol` | Custom `expandSymbol` slot (`TextExpandSymbol`) |
| `src/pages/property-label.vue` | `/property-label` | Custom `label` parent (whole row incl. expand; suppresses child slots) |
| `src/pages/enum-panel.vue` | `/enum-panel` | Custom enum `typePanel` (`DictEnumPanel` + batch import) |
| `src/pages/type-panel.vue` | `/type-panel` | Custom `typePanel` (string) + unsupported type hides panel |
| `src/pages/object-panel.vue` | `/object-panel` | Custom object `typePanel` (`CompactObjectPanel`) |
| `src/pages/array-panel.vue` | `/array-panel` | Custom array `typePanel` (`CompactArrayPanel`) |
| `src/pages/string-formats.vue` | `/string-formats` | `stringFormats` options + optional `stringFormat` slot |
| `src/pages/property-hooks.vue` | `/property-hooks` | `useSchemaAtPath` / `usePropertyNode` / `usePropertyExpanded` |
| `src/pages/preview.vue` | `/preview` | Live form preview + Ajv validation |

Shell chrome only (locale / theme / nav) lives in `src/layouts/PlaygroundLayout.vue` and wraps `<RouterView />` from `App.vue`. Generated route types: `src/route-map.d.ts`.

Shared helpers kept intentionally small:

- `src/playground/sampleData.ts` — pure demo constants (cloned per page)
- `src/playground/themes.ts` — theme presets
- `src/components/*` — demo widgets / preview UI

## What to try

| Feature | Where |
| --- | --- |
| Default vs shadcn / Nuxt UI key/title inputs | Theme select → **shadcn** or **Nuxt UI key/title inputs** |
| Product Choice (labeled oneOf) | `/schema` sample fields `country`, `role` |
| Combinator oneOf | `/schema` sample field `paymentMethod` |
| Custom `keyInput` | `/key-input` |
| Custom `titleInput` | `/title-input` |
| Custom pill `typeSelector` | `/type-selector` |
| Custom `requiredToggle` | `/required-toggle` |
| Custom `deleteButton` | `/delete-button` |
| Custom `expandSymbol` | `/expand-symbol` |
| Custom `label` (whole property row incl. expand) | `/property-label` |
| Path schema + expand hooks | `/property-hooks` |
| Custom enum `typePanel` (batch dict) | `/enum-panel` |
| Custom `typePanel` + unsupported type | `/type-panel` |
| Custom object `typePanel` | `/object-panel` |
| Custom array `typePanel` | `/array-panel` |
| Live form preview | `/preview` |

No product API is defined here; this app only validates the packages.

The Astro docs site ([`apps/docs`](../docs)) embeds these page SFCs as Vue islands (`client:only="vue"`). Keep pages standalone so that import works without the playground router shell.
