# `user-profile-app`

A minimal now-sdk app rendering `<now-schema-form>` against `sys_user`. Each
of the three [`src/client/variants/`](./src/client/variants) files is a
self-contained DSL pattern you can read and copy. `app.tsx` is just a sys_id
input + a radio picker to switch between them; everything else is now-sdk
scaffolding.

Consumes `now-schema-ui` via `workspace:*` — library rebuilds reflect without a re-install.

## Run

From the library root:

```bash
pnpm install
pnpm build
pnpm --filter user-profile-app dev
```

## Deploy

```bash
pnpm build
pnpm deploy
```

## Iterate on the library

```bash
# terminal 1
cd "now-schema-ui" && pnpm dev

# terminal 2
cd "now-schema-ui/examples/user-profile-app" && pnpm dev
```
