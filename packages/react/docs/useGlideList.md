# useGlideList

Loads one page of records from a Glide table, plus the list layout's columns and the table label.
It calls `loadGlideList` from `@servicenow/ui-sdk`, which sends one GraphQL request to the
instance's `GlideListLayout` backend.

```ts
function useGlideList(
	table: string,
	options?: UseGlideListOptions,
): UseGlideListState;
```

## When to use

- You render your own list UI over Glide data: cards, a chart, a picker.
- You read a table's list layout (its columns and labels) without rendering a table.

[NowList](./NowList.md) in table mode calls `useGlideList` itself and adds sorting, filtering,
grouping and paging UI. Use the hook when you want the data without that UI.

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

### `UseGlideListOptions`

The loader options, all but `table`, plus `onLoadingChange`.

Also accepts every field of `LoadGlideListOptions` except 'table'.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `onLoadingChange` | `(loading: boolean) => void` | No | - | Called with `true` when a fetch starts and `false` when it settles. |

### `UseGlideListState`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `records` | `ListRecord[] \| null` | Yes | - | The current page of rows. `null` until the first response. Kept during a refetch and after a failed refetch. |
| `total` | `number \| undefined` | Yes | - | Total matching rows, or `undefined` when the platform returns no count. |
| `columns` | `ListColumn[]` | Yes | - | Column metadata from the resolved list layout. |
| `tableLabel` | `string` | Yes | - | The table's label (e.g. "Incident"). |
| `appliedSort` | `ListSort \| undefined` | Yes | - | The sort the platform applied (its default when none was requested). |
| `groups` | `ListGroup[]` | No | - | Server-computed group buckets, when the `groupBy` option was set. |
| `groupCount` | `number` | No | - | Total number of groups across all pages (when grouped). |
| `loading` | `boolean` | Yes | - | True from the first render until a response settles, and during every refetch. |
| `error` | `string \| null` | Yes | - | The last fetch failure, as a message string. Cleared when a fetch starts. |
| `reload` | `() => Promise<void>` | Yes | - | Re-run the last fetch with the same table and options. Never rejects: a failure sets `error`. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Options

| Option | Type | Default | Effect |
| --- | --- | --- | --- |
| `fields` | `string[]` | the list layout's columns | Columns to fetch, in order. |
| `query` | `string` | `""` | Encoded query, such as `active=true`. |
| `fixedQuery` | `string` | `""` | Encoded query the user can't remove. |
| `filters` | `ListFilters` | none | Per-column filters keyed by field. Blank values are ignored. |
| `orderBy` | `string` | the table's default order | Sort field. |
| `orderDir` | `"asc" \| "desc"` | `"asc"` | Direction for `orderBy`. |
| `groupBy` | `string` | none | Group field. See [Grouping](#grouping). |
| `limit` | `number` | `50` | Rows per page. The hook forwards it as `limit`. |
| `offset` | `number` | `0` | Row offset for paging. |
| `view` | `string` | the default list view | List view whose columns and access controls apply. |
| `queryCategory` | `string` | `"list"` | List context category. |

The loader joins the query parts with `^` in this order: `query`, the encoded `filters`,
`GROUPBY<groupBy>`, then `ORDERBY<orderBy>` or `ORDERBYDESC<orderBy>`.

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

## Refetch triggers

The fetch re-runs when `table`, the provider's instance, or `JSON.stringify(options)` changes,
and when you call `reload()`. An inline options object with the same values doesn't refetch.
Two consequences follow from the JSON comparison:

- Reordering the keys of an equal object refetches once.
- `undefined` values and functions don't count.

`useGlideList` ignores `options.instance` and always uses the nearest
[NowInstanceProvider](./NowInstanceProvider.md).

A provider reaches the hook only when both come from one barrel, because the `/hooks/*` subpath bundles its own context. See [Import paths](./ImportPaths.md).

## Loading and errors

| Moment | `records` | `loading` | `error` |
| --- | --- | --- | --- |
| First render | `null` | `true` | `null` |
| Fetch resolves | the page | `false` | `null` |
| Fetch rejects | kept (`null` if no page loaded yet) | `false` | message |
| Inputs change or `reload()` | kept | `true` | cleared to `null` |

`records` is `null` only until the first response, so use it as the first-load test. On later
fetches the previous rows stay on screen, and `total`, `columns` and `tableLabel` also keep
their last values on failure.

```tsx
if (records === null) return <Spinner />;
return <div aria-busy={loading}>…</div>;
```

`error` is the thrown `Error`'s `message`, or `String(value)` for a non-`Error`. A GraphQL
failure reads `"[ui-components] GraphQL error: …"`. `total` is `undefined` when the platform
returns no count.

## Concurrency and unmount

Each fetch discards its result if its inputs change, `reload()` runs, or the component unmounts
before it settles. Only the newest request updates state, so fast paging never shows an older
page, and the React StrictMode remount leaves no stale state.

`reload()` resolves once its fetch settles, to `void`. It never rejects: a failure sets
`error`.

## Requests

`useGlideList` sends `POST /api/now/graphql`, resolved against the provider's `baseUrl`. For a
cross-origin instance, its CORS rules must allow `POST` to that path and your configured auth
headers.

## Reading a row

A `ListRecord` is `{ sysId, fields, className?, displayValue? }`. `className` is the record's
table, and `displayValue` is its display field. Each entry in `fields` is
`{ value, displayValue, link? }`:

```tsx
record.fields.assigned_to?.value;        // sys_id of the referenced user
record.fields.assigned_to?.displayValue; // "Abel Tuter"
record.fields.assigned_to?.link;         // set for reference fields only
```

`displayValue` falls back to `value` when the server sends none. Use `displayValue` for text a
person reads. `records` contains only leaf rows: the loader drops aggregate rows that have no sys_id.

## Grouping

Set `groupBy` and the server buckets the matching rows by that field. `groups` then holds one
`ListGroup` per bucket on this page, as `{ value, label, field, count?, query?, records }`.
`count` is the bucket's total across all pages, and `query` is an encoded query that filters to
the bucket.

- When grouped, the server applies `limit` to the rows inside each group, not to the number of
  groups. The library doesn't control this.
- The hook forwards `limit` and `offset` to the server. `groupCount` is the total number of
  groups, so a group pager uses `groupCount`, not `groups.length`.
- `records` holds every group's rows flattened in group order, followed by any rows outside a
  group.
