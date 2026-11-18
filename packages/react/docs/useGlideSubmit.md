# useGlideSubmit

Saves a record through the Glide record API — insert or update, decided by the
sys_id.

```ts
import { useGlideSubmit } from "@servicenow/ui-react/hooks/useGlideSubmit";
```

```ts
function useGlideSubmit(
	table: string,
	sysId: string,
	options: SaveRecordOptions = {},
): UseGlideSubmitResult;
```

## When to use

- To drive submit yourself from a schema-mode [NowForm](./NowForm.md).
- To save from a hand-built form without reimplementing the insert/update split.

Table mode wires this automatically, so you only need it when the form doesn't
know its own table.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useGlideSubmit.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useGlideSubmit.example.tsx -->
```tsx
import { useGlideSubmit } from "@servicenow/ui-react/hooks/useGlideSubmit";
import { NowForm } from "@servicenow/ui-react/NowForm";
import type { JSONSchema7 } from "json-schema";
import { useState } from "react";

const schema: JSONSchema7 = {
	type: "object",
	properties: {
		short_description: { type: "string", title: "Summary" },
		description: { type: "string", title: "Description" },
	},
	required: ["short_description"],
};

export default function Example() {
	const [data, setData] = useState<Record<string, unknown>>({});
	// `"-1"` (or "") means "new record", so `submit` inserts and resolves with
	// the new sys_id. An existing sys_id updates in place.
	const { submit, status, error } = useGlideSubmit("incident", "-1");

	return (
		<>
			<NowForm
				schema={schema}
				data={data}
				onChange={setData}
				actions={{
					submit: {
						label: status === "saving" ? "Creating…" : "Create",
						onSubmit: async (event) => {
							const { sysId } = await submit(event.data);
							if (sysId) console.log("created", sysId);
						},
					},
				}}
			/>
			{/* `error` is a GlideWriteError; `.message` is the user-safe reason. */}
			{error ? <p role="alert">{error.message}</p> : null}
		</>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Result

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/useGlideSubmit.types.generated.md) -->
<!-- The below content is automatically added from ./generated/useGlideSubmit.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `SubmitStatus` | `'idle' \| 'saving' \| 'error'` |  |

### `SubmitResult`

Result of a save.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `sysId` | `string` | No | - | The new record's sys_id, on insert. Absent on update. |
| `status` | `'success' \| 'partial'` | Yes | - | `'partial'` when the server didn't keep every submitted value. |
| `fieldErrors` | `Record<string, string[]>` | Yes | - | Per-field reasons, keyed by field name, ready to merge into a form's inline errors. |
| `fieldWriteErrors` | `FieldWriteError[]` | Yes | - | The same reasons with their full detail (submitted vs. stored value). |
| `serverValues` | `Record<string, string>` | Yes | - | What the server actually stored, for fields it reported on. |
| `serverMessages` | `ValidationFormMessage[]` | Yes | - | What the rules that ran said, via `gs.addInfoMessage`. Not a failure signal: a rule may narrate a save it allowed. |

### `UseGlideSubmitResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `submit` | `(data: Record<string, unknown>) => Promise<SubmitResult>` | Yes | - |  |
| `status` | `SubmitStatus` | Yes | - |  |
| `error` | `GlideWriteError \| null` | Yes | - | The last failure: show `error.message`, branch on `error.kind`, and prefer `error.serverMessages` when a rule explained the refusal itself. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Insert vs. update

The `sysId` you pass decides which happens:

| `sysId` | Behaviour | Resolves with |
| --- | --- | --- |
| `""` or `"-1"` | Inserts a new record | A `SubmitResult` including `sysId` — the new record's id |
| Anything else | Updates that record in place | A `SubmitResult` without `sysId` |

Either way the `SubmitResult` is `{ sysId?, status, fieldErrors, fieldWriteErrors, serverValues, serverMessages }`.
`status` is `"success"`, or `"partial"` when the record saved but some fields were not written (see `fieldWriteErrors`).

So a create form passes `"-1"` and reads the id back:

```ts
const { sysId } = await submit(data);
if (sysId) navigate(`/incident/${sysId}`);
```

## Status and errors

`status` moves `'idle'` → `'saving'` → `'idle'`, or `'error'` on failure. `error`
holds the message.

A rule that refused the write may have said why, on `error.serverMessages` — the
same messages a resolved save reports as `SubmitResult.serverMessages`. Prefer
them over `error.message`, which is only our generic per-kind wording.

`submit` **rethrows** after recording the error, so a caller that awaits it must
handle the rejection — including inside `NowForm`'s `actions.submit.onSubmit`,
where a throw is treated as preventing the default save and surfaces as the
form's `submitError`.
That's usually the behaviour you want; catch it only if you're handling the failure
some other way.
