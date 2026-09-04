# useGlideDelete

Deletes a record through the Glide record API.

```ts
import { useGlideDelete } from "@servicenow/react-components/hooks/useGlideDelete";
```

```ts
function useGlideDelete(table: string, sysId: string): UseGlideDeleteResult;
```

## When to use

- To wire your own Delete control outside a form.
- To delete from a list row or a detail header.

[NowForm](./NowForm.md) in table mode wires its Delete action with this
already, including the confirmation dialog — so reach for the hook only when the
control lives somewhere the form doesn't reach.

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
} from "@servicenow/react-components/AlertDialog";
import { Button } from "@servicenow/react-components/Button";
import { useGlideDelete } from "@servicenow/react-components/hooks/useGlideDelete";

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
								variant="negative"
								onClick={async () => {
									// `remove` rethrows, so guard if you handle it here.
									await remove();
									onDeleted();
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
| `DeleteStatus` | `'idle' \| 'deleting' \| 'error'` |  |

### `UseGlideDeleteResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `remove` | `() => Promise<ValidationFormMessage[]>` | Yes | - | Resolves with what the rules that ran said, `[]` when they said nothing. |
| `status` | `DeleteStatus` | Yes | - |  |
| `error` | `GlideWriteError \| null` | Yes | - | The last failure: show `error.message`, branch on `error.kind`, and prefer `error.serverMessages` when a rule explained the refusal itself. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Status and errors

`status` moves `'idle'` → `'deleting'` → `'idle'`, or `'error'` on failure. `error`
holds the message.

A rule that refused the delete may have said why, on `error.serverMessages` —
prefer it over `error.message`, which is only our generic per-kind wording. A
delete the rules *allowed* resolves with their messages instead, since the record
is gone and can no longer carry them:

```ts
const messages = await remove();
// e.g. [{ level: 'info', message: 'Linked tasks were reassigned.' }]
```

`remove` **rethrows** after recording the error, so `await remove()` needs handling
if you're doing anything after it:

```ts
try {
	await remove();
	navigate("/incidents");
} catch {
	// `error` already holds the message — this is just to stop the navigation.
}
```

## Confirm first

The hook deletes immediately. It has no confirmation of its own, and a delete
button that fires on the first click is a bug waiting to be filed — put an
[AlertDialog](./AlertDialog.md) in front of it, as the example does.

## After deleting

Nothing else updates itself. The record is gone, so navigate away or refresh the
list — a form still showing a deleted record is worse than an empty screen.
