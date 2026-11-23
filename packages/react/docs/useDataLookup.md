# useDataLookup

Recomputes derived fields from the table's data-lookup definitions.

Data-lookup definitions are `dl_definition` records, which set one field from others. The hook
returns a `recompute` function that POSTs the form to the instance and resolves with the
recomputed values. It renders nothing and holds no state.

```ts
import { useDataLookup } from "@servicenow/ui-react/hooks/useDataLookup";
```

```ts
function useDataLookup(options: UseDataLookupOptions): UseDataLookupResult;
```

## When to use

- In a hand-built form over a Glide table with data-lookup definitions, so derived
  fields update as the user edits. The standard case is incident `priority`,
  computed from `impact` and `urgency`.

Without this hook, a hand-built form shows a stale derived value until the record
is saved. [NowForm](./NowForm.md) in table mode already calls `useDataLookup`, so
use the hook only when you manage form state yourself.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useDataLookup.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useDataLookup.example.tsx -->
```tsx
import type { LoadGlideFormResult } from "@servicenow/ui-sdk";
import { useDataLookup } from "@servicenow/ui-react/hooks/useDataLookup";
import { useGlideForm } from "@servicenow/ui-react/hooks/useGlideForm";
import { NowForm } from "@servicenow/ui-react/NowForm";
import { useRef, useState } from "react";

/**
 * Mirrors the platform's data-lookup behavior in a hand-rolled form: editing
 * `impact` or `urgency` asks the server to recompute `priority`. The hook
 * follows cascades itself, one definition request at a time.
 */
export default function Example({ sysId }: { sysId: string }) {
	const { form } = useGlideForm("incident", sysId);
	if (!form) return <p>Loading…</p>;
	return <IncidentForm form={form} sysId={sysId} />;
}

function IncidentForm({
	form,
	sysId,
}: {
	form: LoadGlideFormResult;
	sysId: string;
}) {
	// Seed from the loaded record so the form starts with its stored values.
	const [data, setData] = useState(form.data);
	const [displayValues, setDisplayValues] = useState(form.displayValues);

	// Numbers each edit so an older recompute can't overwrite a newer one.
	const latest = useRef(0);

	const { recompute } = useDataLookup({
		table: "incident",
		sysId,
		fields: form.dataLookupFields,
		encodedRecord: form.meta.encodedRecord,
	});

	return (
		<NowForm
			schema={form.schema}
			ui={form.ui}
			data={data}
			displayValues={displayValues}
			onChange={async (next, change) => {
				setData(next);
				const requestId = ++latest.current;
				// Every field the lookups returned, or null when the edited
				// field drives no lookup. `displayValues` still holds the edited
				// field's old label, so send its new value in its place.
				const updates = await recompute(change.field, next, {
					...displayValues,
					[change.field]: String(change.value ?? ""),
				});
				if (!updates || requestId !== latest.current) return;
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
| `sysId` | `string` | No | - | Record sys_id. Omit it (or pass `""`) for a new record; the request then sends `-1`. |
| `fields` | `DataLookupField[]` | No | - | Data-lookup field map from the loaded form (`LoadGlideFormResult`). |
| `encodedRecord` | `string` | No | - | The record's encoded state (form layout `encodedRecord`). |

### `DataLookupUpdates`

Fields a recompute changed: new raw values and their resolved labels.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `values` | `Record<string, string>` | Yes | - | Raw value per field name, for every field any lookup returned (changed or not). |
| `displayValues` | `Record<string, string>` | Yes | - | Display value per field name, for the same fields as `values`. |

### `UseDataLookupResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `recompute` | `(changedField: string, data: Record<string, unknown>, displayValues?: Record<string, string>) => Promise<DataLookupUpdates \| null>` | Yes | - | Recompute derived fields after `changedField` changed. Pass the form's values after the change as `data` and `displayValues`. Resolves to every field the lookups returned, or `null` when `changedField` drives no lookup, the hook is inert, or no lookup returned a field. Never rejects: a failed definition request is skipped. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## How a recompute goes

Call `recompute(changedField, data, displayValues)` after a field changes. Pass
the form's values **after** the change. `recompute` then:

1. Resolves to `null` without a request if `table` is absent or `changedField`
   drives no lookup. Calling it on every change is safe.
2. Queues the definitions that `changedField` triggers.
3. Runs the queue one request at a time:
   `POST /api/now/ui/datalookup/{definitionSysId}`, with the serialized form and
   `encodedRecord`. Each request sees the results of the earlier ones.
4. Follows cascades on the client. If a returned field drives its own lookup, the
   hook appends that field's definitions to the queue, once per field.
5. Skips a definition whose request rejects and continues with the rest.
6. Resolves with `{ values, displayValues }` for every field any lookup returned,
   or `null` if none returned a field.

`recompute` never rejects. A returned field appears in the result even when its
value didn't change. Apply both maps: `values` holds raw values for the stored
data, and `displayValues` holds the labels a person reads.

```ts
const updates = await recompute(change.field, next, displayValues);
if (updates) {
	setData((d) => ({ ...d, ...updates.values }));
	setDisplayValues((d) => ({ ...d, ...updates.displayValues }));
}
```

## Where the inputs come from

`fields` and `encodedRecord` come from a loaded form: `dataLookupFields` and
`meta.encodedRecord` on [`useGlideForm`](./useGlideForm.md)'s `form`.
`dataLookupFields` is `[]` for a table with no lookup definitions. For a new
record, omit `sysId`; the request sends `sysparm_sys_id=-1`.

`recompute` changes identity when `table`, `sysId`, `fields`, `encodedRecord` or
the instance changes. Its own arguments don't affect identity.

The hook follows the nearest [NowInstanceProvider](./NowInstanceProvider.md). A provider reaches the hook only when both come from one barrel, because the `/hooks/*` subpath bundles its own context. See [Import paths](./README.md#import-paths).

## When it stays idle

If `table` is absent (schema mode, a form with no Glide table behind it),
`recompute` always resolves to `null` and makes no request. The same happens when
`fields` is `undefined` or `[]`.

## Caveats

- `recompute` has no stale-response handling. If the user edits two trigger
  fields quickly, the two calls can resolve out of order, and the older result
  can overwrite the newer one. If that matters, number your calls and apply only
  the latest result.
- A failed definition request is skipped silently. The derived field keeps its
  previous value, and nothing reports the failure. If you need to surface it,
  call `runDataLookup` from `@servicenow/nui-core` yourself.
