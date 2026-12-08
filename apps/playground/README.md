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

## What to try

| Feature | Where |
| --- | --- |
| Default vs shadcn / Nuxt UI key/title inputs | Theme select → **shadcn** or **Nuxt UI key/title inputs** |
| Product Choice (labeled oneOf) | Sample fields `country`, `role` |
| Combinator oneOf | Sample field `paymentMethod` (object branches) |
| Custom `keyInput` / batch `oneOfInput` | Header toggles |
| UI definition editor | Tab **ui-loop** |
| Live form preview | Tab **preview** |

No product API is defined here; this app only validates the packages.
