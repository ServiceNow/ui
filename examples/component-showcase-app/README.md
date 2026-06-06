# `component-showcase-app`

A now-sdk app that renders every primitive exported by
[`@servicenow/now-schema-ui-react`](../../packages/react/) on a single UI page —
buttons, inputs, selection controls, overlays, menus, navigation, and more.

It's a faithful port of the `radix-ui` prototype's `Showcase`, with the only
change being where the components come from: instead of importing the
hand-rolled primitives locally, the client imports them from the published
package and pulls in its stylesheet at
`@servicenow/now-schema-ui-react/style.css`.

The client `Showcase.tsx` holds the demo; `app.tsx` just renders it. The
showcase markup uses plain layout classes (`.showcase`, `.section`, `.row`,
`.stack`) defined in `app.css` — all colors, spacing, and type read from the
library's `--ds-*` design tokens, so the page chrome re-themes together with
the primitives.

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
