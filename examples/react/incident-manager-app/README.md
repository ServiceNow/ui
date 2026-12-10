# `incident-manager-app`

A now-sdk app that demonstrates what
[`@servicenow/ui-react`](../../../packages/react/) does when the **server**
rejects or rewrites a save, rather than when the user's input is invalid.

1. [`<NowList>`](../../../packages/react/src/components/NowList.tsx) renders open
   incidents.
2. Clicking a row opens
   [`<NowForm>`](../../../packages/react/src/components/NowForm.tsx) in a dialog,
   loaded for that `incident` + `sysId`.
3. Saving goes through core's `saveRecord`, which reports three outcomes: the
   write was rejected, the write succeeded but the server didn't keep every
   value it was sent, or a clean save. The dialog only closes on the last one —
   see the comment block in
   [`IncidentFormDialog.tsx`](./src/client/components/IncidentFormDialog.tsx).

Like the other data-component examples, this needs a live instance: `NowList`
and `NowForm` call the page's origin using `window.g_ck`, so run it inside
ServiceNow.

## The probe business rules

> **Installing this app puts live business rules on `incident` that abort saves
> and deletes.** Install it on a development instance.

Each rule is gated on the **Short description** starting with a marker, so an
incident without one behaves normally, and `order: 1000` puts them behind any
real rule on the table. The rules and what each one demonstrates are documented
in
[`incident-probes.now.ts`](./src/fluent/business-rules/incident-probes.now.ts).

| Marker | What it demonstrates |
|---|---|
| `BR_BLOCKED` | An aborted update — the dialog stays open with the reason and keeps your edits. |
| `BR_NO_DELETE` | An aborted delete — the record stays in the list. |
| `BR_MUTATE` | A save that returns `200` having replaced what you typed, reported as a partial save. |
| `BR_ASYNC` | A rule that changes the record after the response was sent, so the form is legitimately stale. |

To try one, create an incident whose short description starts with the marker,
then edit and save it from the app.

## Run

From the workspace root:

```bash
pnpm install
pnpm build
pnpm --filter incident-manager-app dev
```

Then open `sn_incident_manage_incident_manager.do` on your instance.

## Deploy

```bash
pnpm --filter incident-manager-app build
pnpm --filter incident-manager-app deploy
```

## Typecheck

```bash
pnpm --filter incident-manager-app typecheck
```

The app-level [`tsconfig.json`](./tsconfig.json) covers all of `src/`, and the
root `pnpm typecheck` picks it up. It exists alongside the three configs the SDK
scaffolds under `src/` (`client`, `server`, `fluent`) because those cover
different targets for the build — `now.config.json` points the build at
`src/server/tsconfig.json`, and none of them include the Fluent `*.now.ts`
files.
