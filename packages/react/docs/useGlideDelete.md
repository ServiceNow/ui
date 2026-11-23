# useGlideDelete

Returns a `remove` function that deletes one record through the instance's GlideRecord UI
endpoint (`DELETE /api/now/ui/glideRecord/{table}/{sysId}`).

```ts
import { useGlideDelete } from "@servicenow/ui-react/hooks/useGlideDelete";
```

```ts
function useGlideDelete(table: string, sysId: string): UseGlideDeleteResult;
```

## When to use

- You wire your own Delete control outside a form, such as in a list row or a detail header.

[NowForm](./NowForm.md) in table mode wires its Delete action with `useGlideDelete`, including
the confirmation dialog (see [NowForm: Delete](./NowForm.md#delete)). Use the hook directly only
when the control lives outside the form.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useGlideDelete.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useGlideDelete.example.tsx -->
```tsx
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@servicenow/ui-react/AlertDialog";
import { Button } from "@servicenow/ui-react/Button";
import { useGlideDelete } from "@servicenow/ui-react/hooks/useGlideDelete";

export default function Example({
	sysId,
	onDeleted,
}: {
	sysId: string;
	onDeleted: () => void;
}) {
	const { remove, status, error } = useGlideDelete("incident", sysId);

	return (
		<>
			<AlertDialog>
				<AlertDialogTrigger asChild>
					<Button variant="negative" disabled={status === "deleting"}>
						{status === "deleting" ? "Deleting…" : "Delete"}
					</Button>
				</AlertDialogTrigger>
				<AlertDialogContent>
					<AlertDialogTitle>Delete this incident?</AlertDialogTitle>
					<AlertDialogDescription>This can't be undone.</AlertDialogDescription>
					<AlertDialogFooter>
						<AlertDialogCancel asChild>
							<Button variant="secondary">Cancel</Button>
						</AlertDialogCancel>
						<AlertDialogAction asChild>
							<Button
								variant="primary"
								onClick={async () => {
									try {
										await remove();
										onDeleted();
									} catch {
										// `remove` rethrows after setting `error`, which renders
										// below. Catching stops `onDeleted` and an unhandled rejection.
									}
								}}
							>
								Delete
							</Button>
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
			{/* `error` is a GlideWriteError; `.message` is the user-safe reason —
			    a rule blocking the delete reads as such, not as a raw 403. */}
			{error ? <p role="alert">{error.message}</p> : null}
		</>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Result

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/useGlideDelete.types.generated.md) -->
<!-- The below content is automatically added from ./generated/useGlideDelete.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `DeleteStatus` | `'idle' \| 'deleting' \| 'error'` | `"deleting"` while a request is in flight, `"error"` after a rejected delete until the next `remove`, `"idle"` otherwise. |

### `UseGlideDeleteResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `remove` | `() => Promise<ValidationFormMessage[]>` | Yes | - | Delete the record. Resolves with what the rules that ran said, `[]` when they said nothing. Rejects with a `GlideWriteFailure` after setting `error`: an `Error` whose `.glideError` is the normalized `GlideWriteError` and whose `.cause` is the original error. |
| `status` | `DeleteStatus` | Yes | - |  |
| `error` | `GlideWriteError \| null` | Yes | - | The last failure: show `error.message`, branch on `error.kind`, and prefer `error.serverMessages` when a rule explained the refusal itself. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Status and errors

| Moment | `status` | `error` |
| --- | --- | --- |
| First render | `"idle"` | `null` |
| `remove` called | `"deleting"` | cleared to `null` |
| Resolves | `"idle"` | `null` |
| Rejects | `"error"` (until the next `remove`) | a `GlideWriteError` |

`error` has the same shape and `kind` values as in
[useGlideSubmit](./useGlideSubmit.md#status-and-errors). A business rule (a server-side script
that runs on record operations) that blocks the delete yields `kind: "business-rule-abort"`.
Its own explanation, when it gave one, is on `error.serverMessages`. Prefer that over
`error.message`, which is a fixed per-kind string.

`remove` rejects after setting `error`. The rejection is a `GlideWriteFailure`: an `Error` with
the normalized `GlideWriteError` on `.glideError` and the original thrown value on `.cause`. If
you run code after `await remove()`, catch the rejection:

```ts
try {
	await remove();
	navigate("/incidents");
} catch {
	// `error` already holds the failure; catching stops the navigation.
}
```

## Server messages

`remove` resolves with the messages that rules pushed while allowing the delete, as
`{ message, level }[]`. The record is gone, so nothing else carries them. Levels map from the
platform: `"error"` to `"negative"`, `"warning"` to `"caution"`, anything else to `"neutral"`.
`remove` resolves with `[]` when the rules said nothing.

```ts
const messages = await remove();
// e.g. [{ level: "neutral", message: "Linked tasks were reassigned." }]
```

## Requests

`remove` sends `DELETE /api/now/ui/glideRecord/{table}/{sysId}` with the header
`X-WantSessionNotificationMessages: true`, plus your configured auth headers. For a
cross-origin instance, its CORS rules must allow `DELETE` and those headers. A `200` response
whose body reports `status: "failure"` or `"error"` rejects like an HTTP error.

`useGlideDelete` has no new-record check. Pass the sys_id of a saved record: `"-1"` sends
`DELETE …/{table}/-1`.

## Concurrency and unmount

- `useGlideDelete` has no double-click guard. Disable the control while
  `status === "deleting"`, as the example does.
- Unmounting doesn't cancel an in-flight delete. The server still deletes the record.
- `remove` changes identity only when `table`, `sysId` or the provider's instance changes.
- A provider reaches the hook only when both come from one barrel, because the `/hooks/*` subpath bundles its own context. See [Import paths](./README.md#import-paths).

## Caveats

- `useGlideDelete` deletes on the first call and has no confirmation of its own. Put an
  [AlertDialog](./AlertDialog.md) in front of the control, as the example does.
- Nothing else refreshes after a delete. A form or list still showing the record stays stale,
  so navigate away or call the list's `refetch` (see [useGlideList](./useGlideList.md)).
