# useGlideActions

Loads the UI Actions that the platform form shows for a record.

UI Actions are server-defined buttons and menu items, such as Resolve, filtered by their
conditions and access controls. `useGlideActions` calls `fetchFormActions` from `@servicenow/nui-core`.

```ts
import { useGlideActions } from "@servicenow/ui-react/hooks/useGlideActions";
```

```ts
function useGlideActions(
	table: string,
	sysId: string | null,
	options?: UseGlideActionsOptions,
): UseGlideActionsState;
```

## When to use

- You render platform actions (Resolve, Assign to me, …) in your own UI.

[useGlideForm](./useGlideForm.md) already returns the action set as `form.actions`, from the
same round-trip. [NowForm](./NowForm.md) in table mode uses `form.actions` and calls
`useGlideActions` only when that is `null` (an instance without the `uiActions` backend). If you
load the record with `useGlideForm`, do the same: pass `enabled: form?.actions === null`.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useGlideActions.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useGlideActions.example.tsx -->
```tsx
import { Button } from "@servicenow/ui-react/Button";
import { useGlideActions } from "@servicenow/ui-react/hooks/useGlideActions";
import { formActionStyleToVariant } from "@servicenow/ui-react/NowForm";

export default function Example({
	sysId,
	encodedRecord,
}: {
	sysId: string;
	/** From the loaded form layout's `meta.encodedRecord`. */
	encodedRecord: string;
}) {
	// The platform's condition- and ACL-filtered action set for this record.
	// Conditions evaluate against `encodedRecord`; a new value (e.g. after the
	// form reloads) refetches the set.
	const { actions, loading, error } = useGlideActions("incident", sysId, {
		encodedRecord,
	});

	if (error) return <p role="alert">{error}</p>;

	return (
		<div style={{ display: "flex", gap: 8 }} aria-busy={loading}>
			{actions?.buttons.map((action) => (
				<Button
					key={action.id}
					title={action.hint}
					variant={formActionStyleToVariant(action.formStyle)}
					onClick={() => console.log("run", action.actionName)}
				>
					{action.name}
				</Button>
			))}
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Options and result

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/useGlideActions.types.generated.md) -->
<!-- The below content is automatically added from ./generated/useGlideActions.types.generated.md -->
### `UseGlideActionsOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `view` | `string` | No | - | Form view whose action set + ACLs apply. |
| `query` | `string` | No | - | Encoded query, for new-record condition evaluation. |
| `encodedRecord` | `string` | No | - | The record's encoded state (from the form layout's `encodedRecord`). |
| `enabled` | `boolean` | No | - | Skip fetching when false, and set `actions` to `null`. Defaults to true. |

### `UseGlideActionsState`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `actions` | `FormActionsResult \| null` | Yes | - | The action set. `null` before the first response, after a failed first fetch, and while `enabled` is false. Kept during a refetch. |
| `loading` | `boolean` | Yes | - | True while a fetch is in flight. `false` on the very first render. |
| `error` | `string \| null` | Yes | - | The last fetch failure, as a message string. Cleared when a fetch starts. |
| `reload` | `() => Promise<void>` | Yes | - | Re-fetch with the current arguments. Never rejects: a failure sets `error`. When `enabled` is false it sets `actions` to `null` instead. |
<!-- MARKDOWN-AUTO-DOCS:END -->

`actions` is a `FormActionsResult`, `{ buttons, links, contextMenu }`. Each bucket is an array of
`FormActionRecord`:

| Field | What it holds |
| --- | --- |
| `id` | The UI Action's sys_id. `executeFormAction` sends it to run the action. |
| `name` | Display label. |
| `actionName` | The action verb (`sysverb_update_and_stay`, `resolve_incident`, …). |
| `order` | Sort order within its bucket. The hook doesn't sort. |
| `hint` | Tooltip text, or `undefined`. |
| `formStyle` | `"primary"`, `"destructive"` or `null`. `formActionStyleToVariant` maps these to the [Button](./Button.md) variants `"primary"`, `"negative"` and `"secondary"`. |

`buttons` holds form buttons and `contextMenu` holds form menu items. `links` (related links) is
always `[]` from the `uiActions` backend and has entries only from the fallback backend.
`fetchFormActions` drops actions that need a client script, because the library can't run client scripts.

## Loading and errors

| Moment | `actions` | `loading` | `error` |
| --- | --- | --- | --- |
| First render | `null` | `false` | `null` |
| Fetch starts | kept | `true` | cleared to `null` |
| Fetch resolves | the result | `false` | `null` |
| Fetch rejects | kept (`null` on the first fetch) | `false` | message |
| `enabled` becomes `false` | `null` | unchanged | unchanged |

`loading` is `false` on the first render, before the fetch effect runs. Treat `actions === null`
with `error === null` as "not loaded yet". `error` is the thrown `Error`'s `message`, or
`String(value)` for a non-`Error`.

`reload()` re-fetches with the current arguments and resolves to `void`. It never rejects: a
failure sets `error`. When `enabled` is `false`, `reload()` sets `actions` to `null` and sends no
request.

## Conditions re-evaluate as the record changes

The fetch re-runs when `table`, `sysId`, `view`, `query`, `encodedRecord`, `enabled` or the
provider's instance changes. All option values are primitives, so an inline options object
doesn't refire the fetch.

A provider reaches the hook only when both come from one barrel, because the `/hooks/*` subpath bundles its own context. See [Import paths](./README.md#import-paths).

Pass `encodedRecord` (the serialized record state, from `form.meta.encodedRecord`) to evaluate
conditions against that state. Without it, the hook sends an empty `encoded_record`, so the
instance never sees the user's unsaved edits.
A new `encodedRecord` value refetches, and the previous `actions` stay visible meanwhile.

## Running an action

`useGlideActions` only lists actions. To run a server action, call `executeFormAction` from
`@servicenow/nui-core`. It sends `POST /api/now/ui/ui_action/{id}` with the serialized form
values. Pass the provider's instance yourself, because core functions don't read React context.
Import `useInstanceOptions` and `useGlideActions` from the root barrel, so both see the provider:

```ts
import { executeFormAction, serializeFormFields } from "@servicenow/nui-core";
import { useGlideActions, useInstanceOptions } from "@servicenow/nui-react";

const instance = useInstanceOptions();
/* … */
await executeFormAction({
	actionId: action.id,
	table: "incident",
	sysId,
	fields: serializeFormFields(data, displayValues),
	encodedRecord,
	instance,
});
await reload(); // conditions may have changed
```

## Filtering out the save verbs

The platform's set includes the save, update, insert and delete verbs, including the workspace
`sysverb_ws_*` variants. NowForm drops them because it renders its own Save and Delete. If you
build your own bar next to a NowForm, drop them too:

```ts
const extra = actions?.buttons.filter(
	(a) => !/^sysverb_(ws_)?(update|insert|save|delete)/.test(a.actionName),
);
```

## Requests

`useGlideActions` sends `POST /api/now/graphql`. It asks the `uiActions` backend first and, when
that returns no data, the older `getFormActions` backend, so one fetch can send two requests.
It sends `sysId` `null` or `""` as `"-1"` (a new record), and `view` defaults to `"default"`.

The fetch rejects on a transport error, or when neither backend returns data and the second
response has GraphQL errors. Otherwise an empty result is
`{ buttons: [], links: [], contextMenu: [] }`.

## Caveats

- If `enabled` turns `false` while a fetch is in flight, `loading` stays `true` until `enabled`
  turns back on. Don't drive a spinner from `loading` alone when you toggle `enabled`.
- `enabled: false` doesn't clear a previous `error`. Check `enabled` before rendering `error`.
- `reload()` has no stale-response guard. If `sysId` changes while a reload is in flight, the
  late response can replace `actions` with the previous record's set.
