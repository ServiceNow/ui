# useGlideForm

Loads a record's schema, UI layout, and data for a `(table, sysId)` pair.

```ts
import { useGlideForm } from "@servicenow/ui-react/hooks/useGlideForm";
```

```ts
function useGlideForm(
	table: string,
	sysId: string | null,
	options?: LoadGlideFormOptions,
): UseGlideFormState;
```

## When to use

- To transform the schema before a form sees it — trim fields, retitle, reorder.
- To render something other than a form from the loaded record.

[NowForm](./NowForm.md) in table mode calls this for you. Reach for the
hook only when you need to get between the fetch and the render.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useGlideForm.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useGlideForm.example.tsx -->
```tsx
import { useGlideForm } from "@servicenow/ui-react/hooks/useGlideForm";
import { NowForm } from "@servicenow/ui-react/NowForm";
import type { JSONSchema7 } from "json-schema";
import { useMemo } from "react";

/** Drop every field except the ones we want on this screen. */
function trimToFields(schema: JSONSchema7 | undefined, keep: string[]) {
	if (!schema?.properties) return undefined;
	const properties = Object.fromEntries(
		Object.entries(schema.properties).filter(([name]) => keep.includes(name)),
	);
	return { ...schema, properties } as JSONSchema7;
}

export default function Example({ sysId }: { sysId: string }) {
	// Load the record yourself when you need to transform the schema before the
	// form sees it. `form` is null until the fetch resolves.
	const { form, error, reload } = useGlideForm("incident", sysId, {
		view: "default",
	});

	const schema = useMemo(
		() =>
			trimToFields(form?.schema, ["number", "short_description", "priority"]),
		[form],
	);

	if (error) return <p role="alert">{error}</p>;
	if (!schema) return <p>Loading…</p>;

	return (
		<NowForm
			schema={schema}
			ui={form?.ui}
			defaultData={form?.data}
			displayValues={form?.displayValues}
			actions={{
				submit: {
					onSubmit: async () => {
						await reload();
					},
				},
			}}
		/>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Result

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/useGlideForm.types.generated.md) -->
<!-- The below content is automatically added from ./generated/useGlideForm.types.generated.md -->
### `UseGlideFormState`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `form` | `LoadGlideFormResult \| null` | Yes | - |  |
| `error` | `string \| null` | Yes | - |  |
| `reload` | `() => Promise<void>` | Yes | - | Re-fetch the record from the server (e.g. after a save) and replace the form in place — keeps the current form visible while it refreshes, so server-recalculated fields (business rules, derived values) show up without blanking the screen. |
<!-- MARKDOWN-AUTO-DOCS:END -->

`form` is a `LoadGlideFormResult`, which carries rather more than the schema:

| Field | What it holds |
| --- | --- |
| `schema` | The record's JSON Schema. |
| `ui` | The UI Schema derived from the platform form layout. |
| `data` | Current field values. |
| `displayValues` | Display text for every field with a non-empty display value (reference labels, choice labels, and so on). |
| `meta` | `sysId`, `modCount`, `encodedRecord`, and ACL flags. |
| `formMessages` / `fieldMessages` | Server-supplied messages. |
| `dataLookupFields` | Fields driven by data-lookup definitions — see [`useDataLookup`](./useDataLookup.md). |
| `actions` | Platform UI actions, when the instance exposes them in the same round-trip. |

## Loading and errors

`form` is `null` while loading and also after a failed load, so check `error` first
(it holds the message on failure); after that, `!form` is the loading test — there's
no separate flag.

`sysId === null` loads the empty form: the table's create layout, with defaults and
no record values.

## Options

`options` mirrors the loader's variables — `view`, `query`, `parentTable`,
`parentRecordSysId`, `expandGlideVars`, `skipRelatedListEval`. They're compared by
value, not by identity, so an inline object literal won't refire the fetch on every
render:

```ts
const { form } = useGlideForm("incident", sysId, { view: "esc" });
```

## Reloading

`reload()` re-fetches and replaces the form in place, keeping the current one
visible while it refreshes — so server-recalculated fields (business rules, derived
values) appear after a save without the screen blanking.

```ts
await save(data);
await reload();
```
