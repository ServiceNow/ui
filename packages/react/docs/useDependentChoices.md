# useDependentChoices

Keeps the choices of dependent choice fields current in a form that you build
from [useGlideForm](./useGlideForm.md). The hook fetches a field's choices again
when its controlling field changes, and clears a value that the new choices do not
contain. It returns the form with the current choices in its schema, and the
fields whose choices are not ready. It renders nothing.

```ts
function useDependentChoices(
	options: UseDependentChoicesOptions,
): DependentChoices;

type DependentChoices = {
	form: LoadGlideFormResult | null;
	pending: PendingChoices[];
};

type PendingChoices = {
	field: string;
	controllingField: string;
	status: "loading" | "failed";
};
```

## When to use

- In a form that you build from `useGlideForm` and that shows a choice field
  scoped by another field. The standard pair is `incident.subcategory`, scoped by
  `category`.

[NowForm](./NowForm.md) in table mode calls this hook itself. Widgets, including
custom widgets in `widgetMap`, read the current choices from `ctx.schema` with
`optionsOf`. They do not call this hook.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useDependentChoices.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useDependentChoices.example.tsx -->
```tsx
import {
	NowField,
	NowForm,
	useDependentChoices,
	useGlideForm,
} from "@servicenow/ui-react";
import { useState } from "react";

export default function Example({ sysId }: { sysId: string }) {
	const { form, error } = useGlideForm("incident", sysId);
	const [edited, setEdited] = useState<{
		form: typeof form;
		values: Record<string, unknown>;
	} | null>(null);
	const valuesOf = (current: typeof edited) =>
		(current?.form === form ? current.values : form?.data) ?? {};
	const data = valuesOf(edited);
	const edit = (values: Record<string, unknown>) => setEdited({ form, values });

	const { form: liveForm } = useDependentChoices({
		table: "incident",
		sysId,
		form,
		data,
		onClear: (field) =>
			setEdited((current) => ({
				form,
				values: { ...valuesOf(current), [field]: "" },
			})),
	});

	if (error) return <p role="alert">{error}</p>;
	if (!liveForm) return <p>Loading…</p>;

	return (
		<NowForm
			schema={liveForm.schema}
			ui={liveForm.ui}
			data={data}
			displayValues={liveForm.displayValues}
			onChange={edit}
			selective
		>
			<NowField name="category" />
			<NowField name="subcategory" />
		</NowForm>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Options

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/useDependentChoices.types.generated.md) -->
<!-- The below content is automatically added from ./generated/useDependentChoices.types.generated.md -->
### `UseDependentChoicesOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Table of the loaded record. |
| `sysId` | `string` | No | - | Sys_id of the loaded record, sent with each refresh request. |
| `form` | `LoadGlideFormResult \| null` | Yes | - | The form as `useGlideForm` loaded it. Its choices match its own `data`. |
| `data` | `Record<string, unknown>` | Yes | - | Current form values. |
| `onClear` | `(field: string) => void` | Yes | - | Clear a field whose value is not one of its refreshed choices. |

### `PendingChoices`

A dependent choice field whose choices for the current value are not ready.

Also accepts every field of `Dependent`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `status` | `'loading' \| 'failed'` | Yes | - |  |

### `DependentChoices`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `form` | `LoadGlideFormResult \| null` | Yes | - | `form` with the current choices of each dependent choice field. |
| `pending` | `PendingChoices[]` | Yes | - | Fields whose choices are loading or did not load, which block a save. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## What it does

A field is dependent when its schema has an `x-snc-dependent: { field }`
extension that names the controlling field, and the schema has a choice list.
The list can be empty.

`loadGlideForm` gives a dependent choice field an empty
`oneOf` when the field has no choices for the loaded controlling value. The
loaded schema has the choices for the controlling value in `form.data`. For each
dependent field, the hook compares the controlling value in `data` with the value
in `form.data`, as strings:

1. If the values are the same, the hook returns the schema's choices and makes no
   request. If the values were different before, the hook calls `onClear` when
   the field's value is not in the schema's choices. The hook does not clear the
   value that the field has in `form.data`.
2. If the values are different, the hook calls `fetchChoiceData` with
   `{ [controllingField]: value }` as `serializedChanges`. Until the request
   settles, the hook sets `ui:disabled` on the field and keeps the last choices it
   returned for the field. The field is in `pending` with the status `"loading"`.
3. On success, the hook puts the fetched choices in the field's schema. If the
   field's value is not empty and is not in the fetched choices, the hook calls
   `onClear`. The platform also empties a subcategory that does not belong to the
   chosen category. If the fetched list is empty, the field stays a choice field
   with no choices.
4. On failure, the hook calls `onClear` if the field has a value. The field stays
   disabled until its controlling value changes again. Until then, the field is in
   `pending` with the status `"failed"`.

The hook keeps its state for the whole form, not for each field. A field that
unmounts and mounts again, for example on a tab switch, shows the choices for the
current controlling value. The hook also clears a value when its field is not
mounted.

When `form` changes, for example on a reload after a save, the hook uses the
choices in the new schema.

The hook follows the nearest [NowInstanceProvider](./NowInstanceProvider.md). A provider reaches the hook only when both come from one barrel, because the `/hooks/*` subpath bundles its own context. See [Import paths](./ImportPaths.md).

## Stale responses

The hook drops a response for a controlling value that changed before the
response arrived. It also drops a response that arrives after `form` changes or
after the hook unmounts. It does not abort that request. To decide whether to clear a
value, the hook reads the latest `data` and `onClear`.

## Validation

The returned schema has the current choices, so a form that renders it validates
each dependent field against those choices. A choice field with no choices
accepts only an empty value. While a field is in `pending`, the hook
disables the field. Validation skips a disabled field.

Save only when `pending` is empty. NowForm in table mode blocks Save while
`pending` has a field, even when the field is not on the screen. The form shows a
message for each field. A field whose choices did not load also shows an error.
