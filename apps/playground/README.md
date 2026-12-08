# `@jse/playground`

Interactive demos for `@jse/vue` + `@jse/vue-shadcn` + `@jse/vue-nuxtui`: themes, custom renderer registration, and live form preview.

Each page is a **standalone third-party-style example**: its own sample data, renderer registration, and copy. Pages do not share editor state.

**Integration posture (intentional):** custom widgets own their state and parameters in the host page; the framework only **provide/inject**s render context at paint time. This app does **not** demo an `EditorUiSchema` / `propsSchema` closed editing loop (the old `/ui-loop` page was removed). Optional meta-editing APIs still live in `@jse/vue` — see [`docs/usage.md` §4.6](../../docs/usage.md).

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
| `src/pages/schema.vue` | `/schema` | Data schema editor + optional custom renderers |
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
| Custom `keyInput` / batch `oneOfInput` | Toggles on `/schema` |
| Live form preview | `/preview` |

No product API is defined here; this app only validates the packages.
