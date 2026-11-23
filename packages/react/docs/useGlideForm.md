# useGlideForm

Loads the JSON Schema, UI layout and field values of one record for a `(table, sysId)` pair.
It calls `loadGlideForm` from `@servicenow/nui-core`, which sends a GraphQL request to the instance.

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

- You need to change the schema before a form renders it: trim, retitle or reorder fields.
- You render something other than a form from the loaded record.

[NowForm](./NowForm.md) in table mode calls `useGlideForm` itself. Use the hook directly only
when you need to step in between the fetch and the render.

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
| `form` | `LoadGlideFormResult \| null` | Yes | - | The loaded record. `null` until the first load resolves, after a failed first load, and again whenever `table`, `sysId` or an option changes. |
| `error` | `string \| null` | Yes | - | The last load or reload failure, as a message string. Cleared when a new load starts and when a reload succeeds. |
| `reload` | `() => Promise<void>` | Yes | - | Re-fetch the record (e.g. after a save) and replace `form` in place. The current `form` stays visible while it refreshes, so server-recalculated fields appear without blanking the screen. Never rejects: a failure sets `error` and keeps the previous `form`. |
<!-- MARKDOWN-AUTO-DOCS:END -->

`form` is a `LoadGlideFormResult` from `@servicenow/nui-core`:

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

`useGlideForm` has no `loading` flag. Derive the state from `form` and `error`:

| Moment | `form` | `error` |
| --- | --- | --- |
| First render | `null` | `null` |
| Load resolves | the result | `null` |
| Load rejects | `null` | message |
| `table`, `sysId`, an option value or the instance changes | reset to `null` | reset to `null` |
| `reload()` resolves | the new result | `null` |
| `reload()` rejects | previous result, kept | message |

`!form && !error` is the loading test. After a failed `reload()`, `form` and `error` are both
set. The basic example returns early on `error`, so it hides the record in that case. If you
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

A provider reaches the hook only when both come from one barrel, because the `/hooks/*` subpath bundles its own context. See [Import paths](./README.md#import-paths).

## New records

For a new record, pass `"-1"`. NowForm does the same. It normalizes a missing or empty `sysId`
to `"-1"` before it loads.

`null` behaves differently. It sends `""` to the layout query and `"-1"` to the UI Actions
query. Prefer `"-1"` so your form sends what NowForm sends. What the layout returns for `null`
versus `"-1"` is unverified.

## Reloading

`reload()` re-fetches with the current arguments and replaces `form` in place. The current
`form` stays visible while it refreshes. Call `reload()` after a save so server-recalculated
fields appear.

`reload()` resolves to `void` and never rejects. Read `error` to detect a failure.

```ts
await submit(data);
await reload();
```

## Concurrency and unmount

- A load started by `table`, `sysId` or option changes discards its result if those inputs
  change again or the component unmounts first. A slow response for an earlier `sysId` never
  replaces a newer one, and the React StrictMode remount leaves no stale state.
- `reload()` has no such guard. If `sysId` changes while a reload is in flight, the late
  response can replace `form` with the previous record. Don't call `reload()` across a `sysId`
  change.

## Requests

`useGlideForm` sends `POST /api/now/graphql`, resolved against the provider's `baseUrl`. If the
instance rejects optional dictionary fields as undefined (older instance schemas), the loader
retries once without them. One load can therefore send two requests. For a cross-origin
instance, its CORS rules must allow `POST` to that path and your configured auth headers.
