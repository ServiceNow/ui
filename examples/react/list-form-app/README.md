# `list-form-app`

A now-sdk app that pairs the two data components from
[`@servicenow/ui-react`](../../../packages/react/):

1. Name a **table** (and, optionally, the columns to show).
2. [`<NowList>`](../../../packages/react/src/components/NowList.tsx) fetches that
   table's records — via the core Table-API loader (`loadGlideList`) — and
   renders them as a Workspace-style list.
3. Click a row to drill into it: the list is replaced by a
   [`<NowForm>`](../../../packages/react/src/components/NowForm.tsx)
   for that `table` + `sysId`, which loads the record's schema + values and
   saves back to the instance on submit.
4. **Back to list** clears the selection and returns to the list — unless the
   form has unsaved edits, in which case it confirms first. This is a live
   demo of the form's dirty check: `BackToListButton` in
   [`routes.tsx`](./src/client/routes.tsx) reads `useFormDirty().isDirty`
   and only shows the confirm dialog when it's `true`. A hard refresh or tab
   close is guarded automatically with no extra code — `<NowForm>`
   wires that up internally.

The shell (table/columns inputs, back button) is built from the library's own
`Field` / `Input` / `Button` primitives, so it themes off the same `--ds-*`
tokens as the list and form.

Both data components require a live instance: `NowList` and `NowForm`
make GraphQL / Table-API calls to the page's origin using `window.g_ck`, so run
the app inside ServiceNow.

## Run

From the workspace root:

```bash
pnpm install
pnpm build
pnpm --filter list-form-app dev
```

Then open `x_snc_nsu_lf_now.do` on your instance.

## Deploy

```bash
pnpm --filter list-form-app build
pnpm --filter list-form-app deploy
```

## Smoke test

`scripts/smoke.mjs` logs in to your instance and opens the deployed page in
Chromium. It fails if the list doesn't load, the component styles don't apply, or
the page logs an error. It ignores the errors in `PLATFORM_ERRORS`, which the
platform's own scripts log.

Deploy the app, and then run these commands:

```bash
pnpm exec playwright install chromium
SN_INSTANCE_URL=https://<instance>.service-now.com \
SN_USERNAME=<user> SN_PASSWORD=<password> \
pnpm --filter list-form-app smoke
```

To test your own app, copy the script and change `PAGE` and the two selectors.
