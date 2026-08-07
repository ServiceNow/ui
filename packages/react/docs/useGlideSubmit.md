# useGlideSubmit

Saves a record through the Glide record API — insert or update, decided by the
sys_id.

```ts
import { useGlideSubmit } from "@servicenow/react-components/hooks/useGlideSubmit";
```

```ts
function useGlideSubmit(table: string, sysId: string): UseGlideSubmitResult;
```

## When to use

- To drive submit yourself from a schema-mode [NowSchemaForm](./NowSchemaForm.md).
- To save from a hand-built form without reimplementing the insert/update split.

Table mode wires this automatically, so you only need it when the form doesn't
know its own table.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useGlideSubmit.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useGlideSubmit.example.tsx -->
```tsx
import { useGlideSubmit } from "@servicenow/react-components/hooks/useGlideSubmit";
import { NowSchemaForm } from "@servicenow/react-components/NowSchemaForm";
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
			<NowSchemaForm
				schema={schema}
				data={data}
				onChange={setData}
				submitLabel={status === "saving" ? "Creating…" : "Create"}
				onSubmit={async (event) => {
					const { sysId } = await submit(event.data);
					if (sysId) console.log("created", sysId);
				}}
			/>
			{error ? <p role="alert">{error}</p> : null}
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

Result of a save: carries the new `sysId` on insert, empty on update.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `sysId` | `string` | No | - |  |

### `UseGlideSubmitResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `submit` | `(data: Record<string, unknown>) => Promise<SubmitResult>` | Yes | - |  |
| `status` | `SubmitStatus` | Yes | - |  |
| `error` | `string \| null` | Yes | - |  |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Insert vs. update

The `sysId` you pass decides which happens:

| `sysId` | Behaviour | Resolves with |
| --- | --- | --- |
| `""` or `"-1"` | Inserts a new record | `{ sysId }` — the new record's id |
| Anything else | Updates that record in place | `{}` |

So a create form passes `"-1"` and reads the id back:

```ts
const { sysId } = await submit(data);
if (sysId) navigate(`/incident/${sysId}`);
```

## Status and errors

`status` moves `'idle'` → `'saving'` → `'idle'`, or `'error'` on failure. `error`
holds the message.

`submit` **rethrows** after recording the error, so a caller that awaits it must
handle the rejection — including inside `NowSchemaForm`'s `onSubmit`, where a throw
is treated as preventing the default save and surfaces as the form's `submitError`.
That's usually the behaviour you want; catch it only if you're handling the failure
some other way.
