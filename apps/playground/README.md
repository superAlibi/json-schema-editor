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

## Routes

Each former tab is a vue-router page under a shared shell layout:

| Path | Name | Page |
| --- | --- | --- |
| `/schema` | `schema` | Schema Editor (data schema) |
| `/ui-loop` | `ui-loop` | UI definition & propsSchema closed loop |
| `/preview` | `preview` | Live form preview |

`/` redirects to `/schema`. Shell chrome (locale / theme / infer / validate) lives in `src/layouts/PlaygroundLayout.vue`.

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
