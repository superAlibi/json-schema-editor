# `@jse/playground`

Interactive demo for `@jse/vue` + `@jse/vue-shadcn` + `@jse/vue-nuxtui` + the `propsSchema` / `EditorUiSchema` closed loop.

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

| File | Path |
| --- | --- |
| `src/pages/index.vue` | `/` → redirects to `/schema` |
| `src/pages/schema.vue` | `/schema` |
| `src/pages/ui-loop.vue` | `/ui-loop` |
| `src/pages/preview.vue` | `/preview` |

Shell chrome (locale / theme / infer / validate) lives in `src/layouts/PlaygroundLayout.vue` and wraps `<RouterView />` from `App.vue`. Generated route types: `src/route-map.d.ts`.

## What to try

| Feature | Where |
| --- | --- |
| Default vs shadcn / Nuxt UI key/title inputs | Theme select → **shadcn** or **Nuxt UI key/title inputs** |
| Product Choice (labeled oneOf) | Sample fields `country`, `role` |
| Combinator oneOf | Sample field `paymentMethod` (object branches) |
| Custom `keyInput` / batch `oneOfInput` | Header toggles on `/schema` |
| UI definition editor | `/ui-loop` |
| Live form preview | `/preview` |

No product API is defined here; this app only validates the packages.
