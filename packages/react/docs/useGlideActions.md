# useGlideActions

Loads the UI Actions available for a record — the condition- and ACL-filtered set
the platform form would show.

```ts
import { useGlideActions } from "@servicenow/react-components/hooks/useGlideActions";
```

```ts
function useGlideActions(
	table: string,
	sysId: string | null,
	options?: UseGlideActionsOptions,
): UseGlideActionsState;
```

## When to use

- To render platform actions (Resolve, Assign to me, …) in your own UI.

[NowSchemaForm](./NowSchemaForm.md) in table mode fetches these itself and weaves
them into the footer between Save and Delete, so you only need the hook for a
bespoke action surface.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useGlideActions.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useGlideActions.example.tsx -->
```tsx
import { Button } from "@servicenow/react-components/Button";
import { useGlideActions } from "@servicenow/react-components/hooks/useGlideActions";

export default function Example({
	sysId,
	encodedRecord,
}: {
	sysId: string;
	/** From the loaded form layout's `meta.encodedRecord`. */
	encodedRecord: string;
}) {
	// The platform's condition- and ACL-filtered action set for this record.
	// Passing `encodedRecord` re-evaluates conditions against unsaved edits, so
	// the buttons change as the user types.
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
					variant={
						action.formStyle === "primary"
							? "primary"
							: action.formStyle === "destructive"
								? "danger"
								: "secondary"
					}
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
| `enabled` | `boolean` | No | - | Skip fetching when false. Defaults to true. |

### `UseGlideActionsState`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `actions` | `FormActionsResult \| null` | Yes | - |  |
| `loading` | `boolean` | Yes | - |  |
| `error` | `string \| null` | Yes | - |  |
| `reload` | `() => Promise<void>` | Yes | - |  |
<!-- MARKDOWN-AUTO-DOCS:END -->

`actions` is a `FormActionsResult` — `{ buttons, links, contextMenu }`, each an
array of `FormActionRecord`:

| Field | What it holds |
| --- | --- |
| `id` | The UI Action sys_id — what you POST to run it server-side. |
| `name` | Display label. |
| `actionName` | The verb (`sysverb_update_and_stay`, `resolve_incident`, …). |
| `order` | Sort order within its bucket. |
| `hint` | Tooltip text. |
| `formStyle` | `"primary"`, `"destructive"`, or `null`. Maps cleanly onto [Button](./Button.md) variants. |

## Conditions re-evaluate as the record changes

Pass `encodedRecord` (from the loaded form's `meta.encodedRecord`) and the hook
re-fetches whenever it changes. That's what makes the action set track unsaved
edits — set the state to Resolved and the Resolve button disappears, the same way
the platform form behaves.

Without it you get the actions for the record as last saved.

## Filtering out the save verbs

The platform's set includes save/update/insert/delete verbs — including the
workspace `sysverb_ws_*` variants. `NowSchemaForm` filters those out, because it
owns Save and Delete itself and would otherwise render duplicate buttons. If you're
building your own bar alongside a form, filter them too:

```ts
const extra = actions?.buttons.filter(
	(a) => !/^sysverb_(ws_)?(update|insert|save|delete)/.test(a.actionName),
);
```

## Skipping the fetch

`enabled: false` makes the hook inert and clears `actions` — useful while the record
is still loading, or on a screen where actions aren't shown at all.
