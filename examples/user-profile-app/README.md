# `user-profile-app`

A minimal now-sdk app rendering `<NowSchemaForm>` against `sys_user`. Each
file under [`src/client/variants/`](./src/client/variants) is a self-contained
pattern you can read and copy. `app.tsx` is just a sys_id input + a radio
picker to switch between variants; everything else is now-sdk scaffolding.

Consumes `@servicenow/now-schema-ui-react` and `@servicenow/now-schema-ui-glide`
via `workspace:*` — library rebuilds reflect without a re-install.

## Run

From the workspace root:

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
# terminal 1: rebuild library packages on change
pnpm dev

# terminal 2: run the example app
pnpm --filter user-profile-app dev
```
