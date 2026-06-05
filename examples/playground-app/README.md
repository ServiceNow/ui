# `playground-app`

A now-sdk app that hosts the [`@servicenow/now-schema-ui` playground](../../playground/)
as a UI page inside ServiceNow. When loaded inside the instance, the
playground's mock layer is bypassed — table-mode JSX makes real GraphQL
calls to `/api/now/graphql` via `sn-http-request`, using the page's
`window.g_ck` for auth.

The client `app.tsx` just re-exports `App` from `../../../../playground/App`
via a relative path. Rollup transpiles the playground's TSX as part of
this bundle — no separate build step on the playground side.

## Run

From the workspace root:

```bash
pnpm install
pnpm build
pnpm --filter playground-app dev
```

Then open `x_snc_nsu_play.do` on your instance.

## Deploy

```bash
pnpm --filter playground-app build
pnpm --filter playground-app deploy
```
