# useDataLookup

Recomputes derived fields the way the platform's data-lookup definitions do.

```ts
import { useDataLookup } from "@servicenow/ui-react/hooks/useDataLookup";
```

```ts
function useDataLookup(options: UseDataLookupOptions): UseDataLookupResult;
```

## When to use

- In a hand-built form over a table with data-lookup definitions, so derived fields
  update as the user edits.

The classic case is incident `priority`, computed from `impact` + `urgency`. Without
this, a hand-built form leaves the derived field stale until the record is saved and
the server fixes it — which looks like a bug to the person filling it in.

[NowForm](./NowForm.md) wires this itself, so a schema-driven form
already behaves correctly.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useDataLookup.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useDataLookup.example.tsx -->
```tsx
import { useDataLookup } from "@servicenow/ui-react/hooks/useDataLookup";
import { useGlideForm } from "@servicenow/ui-react/hooks/useGlideForm";
import { NowForm } from "@servicenow/ui-react/NowForm";
import { useState } from "react";

/**
 * Mirrors the platform's data-lookup behaviour in a hand-rolled form: editing
 * `impact` or `urgency` asks the server to recompute `priority`, and cascades
 * are followed server-side.
 */
export default function Example({ sysId }: { sysId: string }) {
	const { form } = useGlideForm("incident", sysId);
	const [data, setData] = useState<Record<string, unknown>>({});
	const [displayValues, setDisplayValues] = useState<Record<string, string>>(
		{},
	);

	const { recompute } = useDataLookup({
		table: "incident",
		sysId,
		fields: form?.dataLookupFields,
		encodedRecord: form?.meta.encodedRecord,
	});

	if (!form) return <p>Loading…</p>;

	return (
		<NowForm
			schema={form.schema}
			ui={form.ui}
			data={data}
			displayValues={displayValues}
			onChange={async (next, change) => {
				setData(next);
				// Returns only the fields that changed, or null when the edited
				// field drives no lookup.
				const updates = await recompute(change.field, next, displayValues);
				if (!updates) return;
				setData((current) => ({ ...current, ...updates.values }));
				setDisplayValues((current) => ({
					...current,
					...updates.displayValues,
				}));
			}}
		/>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Options and result

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/useDataLookup.types.generated.md) -->
<!-- The below content is automatically added from ./generated/useDataLookup.types.generated.md -->
### `UseDataLookupOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | No | - | Table being edited. When absent (schema mode), the hook is inert. |
| `sysId` | `string` | No | - | Record sys_id, or omitted for a new record. |
| `fields` | `DataLookupField[]` | No | - | Data-lookup field map from the loaded form (`LoadGlideFormResult`). |
| `encodedRecord` | `string` | No | - | The record's encoded state (form layout `encodedRecord`). |

### `DataLookupUpdates`

Fields a recompute changed: new raw values and their resolved labels.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `values` | `Record<string, string>` | Yes | - |  |
| `displayValues` | `Record<string, string>` | Yes | - |  |

### `UseDataLookupResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `recompute` | `(changedField: string, data: Record<string, unknown>, displayValues?: Record<string, string>) => Promise<DataLookupUpdates \| null>` | Yes | - | Recompute derived fields after `changedField` changed. `data` / `displayValues` are the form's current values (post-change). Resolves to the changed fields, or null when nothing applies. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## How a recompute goes

Call `recompute(changedField, data, displayValues)` after a field changes, with the
form's values **after** the change. It:

1. Checks whether `changedField` drives any lookup. If not, resolves to `null` — so
   calling it on every change is fine.
2. POSTs the serialized form to the platform's data-lookup endpoint, once per matching
   definition. A definition whose request fails is skipped silently.
3. Follows cascades client-side: if a recomputed field itself drives a lookup, that
   definition is queued and run too.
4. Resolves with every field any lookup returned, as `{ values, displayValues }`, or
   `null` if none returned anything.

Apply both maps — `values` for the stored data, `displayValues` for the labels a
person reads:

```ts
const updates = await recompute(change.field, next, displayValues);
if (updates) {
	setData((d) => ({ ...d, ...updates.values }));
	setDisplayValues((d) => ({ ...d, ...updates.displayValues }));
}
```

## Where the inputs come from

`fields` and `encodedRecord` both come from a loaded form — `dataLookupFields` and
`meta.encodedRecord` on [`useGlideForm`](./useGlideForm.md)'s result. `fields` is
empty for a table with no lookup definitions.

## When it stays idle

Without `table` — schema mode — the hook is inert and `recompute` always resolves to
`null`. Safe to call unconditionally.
