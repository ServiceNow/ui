# `component-showcase-app`

A now-sdk app that renders every base component exported by
[`@servicenow/ui-react`](../../../packages/react/) on a single UI page.

Each section renders the component's example from
[`packages/react/examples`](../../../packages/react/examples/), the same files
the docs site's Showcase page and component pages embed. To change what a
section shows, edit the example there. The section ids and descriptions match
the docs Showcase page.

This app is a smoke test of every component on a real instance, not a starter
template. It imports the examples by relative path, so it builds only inside
this monorepo.

`Showcase.tsx` lists the sections and `app.tsx` renders it. `app.css` defines
the page chrome (`.showcase`, `.section`). The chrome reads the library's
`--ds-*` design tokens, so it re-themes together with the components.

## Run

From the workspace root:

```bash
pnpm install
pnpm build
pnpm --filter component-showcase-app dev
```

Then open `x_snc_nsu_show_now.do` on your instance.

## Deploy

```bash
pnpm --filter component-showcase-app build
pnpm --filter component-showcase-app deploy
```
