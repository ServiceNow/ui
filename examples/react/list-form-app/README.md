# `list-form-app`

A now-sdk app that pairs the two data components from
[`@servicenow/ui-react`](../../../packages/react/):

1. Name a **table** (and, optionally, the columns to show).
2. [`<NowList>`](../../../packages/react/src/components/NowList.tsx) fetches that
   table's records — through the core Table-API loader (`loadGlideList`) — and
   renders them as a Workspace-style list.
3. Click a row to drill into it: a
   [`<NowForm>`](../../../packages/react/src/components/NowForm.tsx)
   for that `table` + `sysId` replaces the list. The form loads the record's
   schema + values and saves back to the instance on submit.
4. **Back to list** clears the selection and returns to the list. If the form
   has unsaved edits, it asks you to confirm first. This is a live demo of the
   form's dirty check: `BackToListButton` in
   [`routes.tsx`](./src/client/routes.tsx) reads `useFormDirty().isDirty`
   and shows the confirm dialog only when it's `true`. `<NowForm>` guards a
   hard refresh or tab close internally, with no extra code.

The shell (table/columns inputs, back button) uses the library's own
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
