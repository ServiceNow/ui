# useGlideForm

Loads the JSON Schema, UI layout and field values of one record for a `(table, sysId)` pair.
It calls `loadGlideForm` from `@servicenow/ui-sdk`, which sends a GraphQL request to the instance.

```ts
function useGlideForm(
	table: string,
	sysId?: string,
	options?: UseGlideFormOptions,
): UseGlideFormState;
```

## When to use

- You need to change the schema before a form renders it: trim, retitle or reorder fields.
- You render something other than a form from the loaded record.

[NowForm](./NowForm.md) in table mode calls `useGlideForm` itself. Use the hook directly only
when you need to step in between the fetch and the render.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useGlideForm.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useGlideForm.example.tsx -->
```tsx
import { useGlideForm } from "@servicenow/ui-react/hooks/useGlideForm";
import { useGlideSubmit } from "@servicenow/ui-react/hooks/useGlideSubmit";
import { NowForm } from "@servicenow/ui-react/NowForm";
import type { JSONSchema7 } from "json-schema";
import { useMemo } from "react";

function trimToFields(schema: JSONSchema7 | undefined, keep: string[]) {
	if (!schema?.properties) return undefined;
	const properties = Object.fromEntries(
		Object.entries(schema.properties).filter(([name]) => keep.includes(name)),
	);
	return { ...schema, properties } as JSONSchema7;
}

export default function Example({ sysId }: { sysId: string }) {
	const { form, error, reload } = useGlideForm("incident", sysId, {
		view: "default",
	});
	const { submit } = useGlideSubmit("incident", sysId);

	const schema = useMemo(
		() =>
			trimToFields(form?.schema, ["number", "short_description", "priority"]),
		[form],
	);

	if (error) return <p role="alert">{error}</p>;
	if (!schema) return <p>Loading…</p>;

	return (
		<NowForm
			// NowForm reads `defaultData` only on mount.
			key={form?.meta.modCount}
			schema={schema}
			ui={form?.ui}
			defaultData={form?.data}
			displayValues={form?.displayValues}
			actions={{
				submit: {
					onSubmit: async (event) => {
						await submit(event.data);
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
### `UseGlideFormOptions`

The loader options `useGlideForm` passes through: all but `table` and `sysId`.

Also accepts every field of `LoadGlideFormOptions` except 'table' \| 'sysId'.

### `UseGlideFormState`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `form` | `LoadGlideFormResult \| null` | Yes | - | The loaded record. `null` until the first load succeeds, and again while a new `table`, `sysId` or option loads. |
| `loading` | `boolean` | Yes | - | True until the load for the current `table`, `sysId` and options completes. Also true during each reload. |
| `error` | `string \| null` | Yes | - | The message of the last failed load for the current `table`, `sysId` and options. Each load sets `error` to `null` when the load starts. |
| `reload` | `() => Promise<void>` | Yes | - | Loads the record again and replaces `form`. The current `form` stays visible during the load. The promise never rejects: a failure sets `error`. In these conditions, `reload` does nothing and resolves: - The `table`, `sysId` or options changed after you got this `reload`. An old `reload` cannot load one record over another record. - The first load has not started. For example, a child component calls `reload` in its mount effect. React runs that effect before the effect of the hook. |
<!-- MARKDOWN-AUTO-DOCS:END -->

`form` is a `LoadGlideFormResult` from `@servicenow/ui-sdk`:

| Field | What it holds |
| --- | --- |
| `schema` | `JSONSchema7` for the form's fields. |
| `ui` | `UISchema` built from the platform form layout (sections, rows, cells). |
| `data` | Field values, coerced per field type. |
| `displayValues` | The display value (human-readable text, such as a reference field's record name) of each field. Fields whose display value is empty are absent. |
| `meta` | `sysId`, `modCount` (optimistic-concurrency token), `baseTable`, `canRead`, `isValid`, `lastErrorMessage`, and `encodedRecord` (the serialized record state, `""` when the server sends none). |
| `formMessages` | Messages attached to the load. These are mostly application-scope conflict notices, not business rule output. Normalize them with `toFormMessages(form)`. |
| `fieldMessages` | Per-field server debug output, as `{ elementId, fieldMessages }[]`. |
| `dataLookupFields` | Fields that data-lookup rules derive (for example `priority` from `impact` and `urgency`), `[]` when the table has none. See [useDataLookup](./useDataLookup.md). |
| `actions` | UI Actions from the same round-trip, or `null` when the instance lacks the `uiActions` backend. See [useGlideActions](./useGlideActions.md). |

## Loading and errors

| Moment | `form` | `loading` | `error` |
| --- | --- | --- | --- |
| First render | `null` | `true` | `null` |
| Load resolves | the result | `false` | `null` |
| Load rejects | `null` | `false` | message |
| `table`, `sysId`, an option value or the instance changes | reset to `null` | `true` | reset to `null` |
| `reload()` starts | previous result, kept | `true` | reset to `null` |
| `reload()` resolves | the new result | `false` | `null` |
| `reload()` rejects | previous result, kept | `false` | message |

After a failed `reload()`, `form` and `error` are both set. The basic example returns early on `error`, so it hides the record in that case. If you
want to keep the record on screen, render `error` next to the form instead.

`error` is the thrown `Error`'s `message`, or `String(value)` for a non-`Error`. A GraphQL
failure reads `"[ui-components] GraphQL error: …"`.

## Options

The load re-runs when `table`, `sysId`, the instance from
[NowInstanceProvider](./NowInstanceProvider.md), or one of these option values changes.
`useGlideForm` compares options by value, so an inline object literal doesn't refire the fetch.

| Option | Type | Sent when omitted |
| --- | --- | --- |
| `view` | `string` | `"default"` |
| `query` | `string` | `""` |
| `parentTable` | `string` | `""` |
| `parentRecordSysId` | `string` | `""` |
| `expandGlideVars` | `boolean` | `true` |
| `skipRelatedListEval` | `boolean` | `true` |

```ts
const { form } = useGlideForm("incident", sysId, { view: "esc" });
```

`useGlideForm` ignores `options.instance`. It always uses the nearest `NowInstanceProvider`. To
target another instance, wrap the subtree in a provider.

A provider reaches the hook only when both come from one barrel, because the `/hooks/*` subpath bundles its own context. See [Import paths](./ImportPaths.md).

## New records

For a new record, omit `sysId`, or pass `""` or `"-1"`. All three load the table's create form
with its default values, the same as NowForm. `isNewRecord(sysId)` from `@servicenow/ui-sdk`
tells you which case you have.

## Reloading

`reload()` re-fetches with the current arguments and replaces `form` in place. The current
`form` stays visible during the refresh. Call `reload()` after a save so server-recalculated
fields appear. NowForm reads `defaultData` only on mount, so key it on `form.meta.modCount` to
show the reloaded values.

`reload()` resolves to `void` and never rejects. Read `error` to detect a failure.

```ts
await submit(data);
await reload();
```

## Concurrency and unmount

- Only the latest load or `reload()` applies its result. The hook discards a load when a change
  to `table`, `sysId` or an option, a later `reload()` or an unmount overtakes it. A slow response
  for an earlier `sysId` never replaces a newer one, and the React StrictMode remount leaves no
  stale state.

## Requests

`useGlideForm` sends `POST /api/now/graphql`, resolved against the provider's `baseUrl`. If the
instance rejects optional dictionary fields as undefined (older instance schemas), the loader
retries once without them. One load can therefore send two requests. For a cross-origin
instance, its CORS rules must allow `POST` to that path and your configured auth headers.
