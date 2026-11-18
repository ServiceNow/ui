# useGlideList

Loads a page of records from a Glide table.

```ts
import { useGlideList } from "@servicenow/ui-react/hooks/useGlideList";
```

```ts
function useGlideList(
	table: string,
	options?: LoadGlideListOptions,
): UseGlideListState;
```

## When to use

- To render your own list UI over Glide data — cards, a chart, a picker.
- To read a table's list layout (its columns and labels) without rendering a table.

[NowList](./NowList.md) in table mode calls this for you, and it already handles
sorting, filtering, grouping, and paging. Use the hook when you want the data but
not that UI.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useGlideList.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useGlideList.example.tsx -->
```tsx
import { useGlideList } from "@servicenow/ui-react/hooks/useGlideList";
import { useState } from "react";

const PAGE_SIZE = 20;

export default function Example() {
	const [offset, setOffset] = useState(0);

	// Options are compared by value, so an inline object is safe — it won't
	// refetch on every render. Previous rows stay visible while the next page
	// loads, so the table never blanks out between pages.
	const { records, total, loading, error, tableLabel } = useGlideList(
		"incident",
		{
			fields: ["number", "short_description", "state"],
			query: "active=true",
			orderBy: "number",
			orderDir: "desc",
			limit: PAGE_SIZE,
			offset,
		},
	);

	if (error) return <p role="alert">{error}</p>;

	return (
		<div aria-busy={loading}>
			<h3>
				{tableLabel} ({total ?? "…"})
			</h3>

			<ul>
				{(records ?? []).map((record) => (
					<li key={record.sysId}>
						{record.fields.number?.displayValue} —{" "}
						{record.fields.short_description?.displayValue}
					</li>
				))}
			</ul>

			<button
				type="button"
				disabled={offset === 0}
				onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
			>
				Previous
			</button>
			<button
				type="button"
				disabled={total !== undefined && offset + PAGE_SIZE >= total}
				onClick={() => setOffset(offset + PAGE_SIZE)}
			>
				Next
			</button>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Result

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/useGlideList.types.generated.md) -->
<!-- The below content is automatically added from ./generated/useGlideList.types.generated.md -->
### `ListSort`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `field` | `string` | Yes | - |  |
| `dir` | `'asc' \| 'desc'` | Yes | - |  |

### `UseGlideListState`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `records` | `ListRecord[] \| null` | Yes | - |  |
| `total` | `number \| undefined` | Yes | - |  |
| `columns` | `ListColumn[]` | Yes | - | Column metadata from the resolved list layout. |
| `tableLabel` | `string` | Yes | - | The table's label (e.g. "Incident"). |
| `defaultSort` | `ListSort \| undefined` | Yes | - | The sort the platform applied (its default when none was requested). |
| `groups` | `ListGroup[]` | No | - | Server-computed group buckets, when the `groupBy` option was set. |
| `groupCount` | `number` | No | - | Total number of groups across all pages (when grouped). |
| `loading` | `boolean` | Yes | - |  |
| `error` | `string \| null` | Yes | - |  |
| `refetch` | `() => void` | Yes | - | Re-runs the last fetch with the same table/options. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Options

`LoadGlideListOptions` covers `fields`, `query`, `orderBy`, `orderDir`, `limit`,
`offset`, `view`, `groupBy`, `filters` (per-column filters, keyed by field, composed
into the query server-side), `fixedQuery` (an encoded query the user can't remove), and
`queryCategory` (list context category, defaults to `list`). They're compared by value, so an inline object is
safe — it won't refetch every render.

```ts
const { records } = useGlideList("incident", {
	fields: ["number", "short_description", "state"],
	query: "active=true",
	orderBy: "number",
	orderDir: "desc",
	limit: 50,
	offset: page * 50,
});
```

## Loading behaviour

On a refetch — a new page, a new sort, a changed query — the previous `records` stay
put and `loading` flips to `true`. The list doesn't blank between pages, which is
the behaviour you want and the thing you'd otherwise have to build.

`records` is `null` only until the first response arrives, so that's the
first-load test:

```tsx
if (records === null) return <Spinner />;
return <div aria-busy={loading}>…</div>;
```

## Reading a row

A `ListRecord` is `{ sysId, fields, className?, displayValue? }`, and each entry in
`fields` carries both the stored value and the display value:

```tsx
record.fields.assigned_to?.value;        // sys_id
record.fields.assigned_to?.displayValue; // "Abel Tuter"
```

Use `displayValue` for anything a person reads.

## Grouping

Pass `groupBy` and the server buckets the rows. `groups` then holds the buckets with
their true totals across all pages, and `groupCount` is how many groups exist
overall — which is what lets a pager step through groups rather than rows.
