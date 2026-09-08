# NowList

A record list styled like the ServiceNow Workspace list.

```ts
import { NowList } from "@servicenow/react-components/NowList";
```

## When to use

- **Table mode** — to list records from a Glide table. The list fetches its own
  rows, and sorting, per-column filtering, grouping, and paging all happen
  server-side against the real result set.
- **Data mode** — to render rows you already have. The same UI, with sorting,
  filtering, and grouping applied client-side over what you passed.

The two are mutually exclusive at the type level: `table` and `records` can't both
be passed. This mirrors [NowForm](./NowForm.md)'s two modes.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/NowList.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/NowList.example.tsx -->
```tsx
import { Badge } from "@servicenow/react-components/Badge";
import { NowList } from "@servicenow/react-components/NowList";

export default function Example() {
	return (
		// Table mode: the list fetches its own rows, and sorting, filtering,
		// grouping, and paging all happen server-side.
		<NowList
			table="incident"
			query="active=true"
			caption="Open incidents"
			defaultLimit={10}
			defaultSort={{ field: "number", dir: "desc" }}
			columns={[
				{ field: "number", label: "Number", width: 120 },
				{ field: "short_description", label: "Summary" },
				{
					field: "priority",
					label: "Priority",
					width: 100,
					align: "center",
					render: (record) => (
						<Badge
							tone={
								record.fields.priority?.value === "1" ? "negative" : "neutral"
							}
						>
							{record.fields.priority?.displayValue}
						</Badge>
					),
				},
				{ field: "assigned_to", label: "Assigned to" },
				// Free-text sorting and filtering on this column make no sense.
				{ field: "sys_updated_on", label: "Updated", sortable: false },
			]}
			onRowClick={(record) => console.log("open", record.sysId)}
		/>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

Data mode, for comparison:

```tsx
<NowList records={records} columns={columns} caption="Search results" />
```

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowList.props.generated.md) -->
<!-- The below content is automatically added from ./generated/NowList.props.generated.md -->
### `NowList`

One of `NowListTableProps` or `NowListDataProps`, documented below — the two are mutually exclusive.

### `NowListCommonProps`

Props accepted in both modes.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `columns` | `NowListColumn[]` | No | - | Columns to render, in order. When omitted, they're inferred — from the list layout in table mode, from the first row's fields in data mode. |
| `className` | `string` | No | - | Extra class on the list root. |
| `caption` | `React.ReactNode` | No | - | Accessible list title, shown above the table. |
| `onRowClick` | `(record: ListRecord) => void` | No | - | Called when a row is clicked or activated via keyboard. Makes rows interactive. |
| `emptyMessage` | `React.ReactNode` | No | `"No records."` | Shown when there are zero rows. |
| `defaultGroupBy` | `string` | No | - | Group rows by a field, rendering each distinct value as a collapsible section with a header and row count. Table mode: grouping is server-side (a `GROUPBY` clause), so each group's count is the true total across all matching rows, and the footer pages through the groups (total from the layout's `groupCount`); the size selector sets how many rows show per group. Data mode: grouping is client-side over the supplied rows. Either way the label is the field's display value. |
| `hideFilter` | `boolean` | No | `false` | Hide per-column filtering. By default the list shows a filter row below the header (toggleable via the "Show/Hide filters" toolbar button) where each column gets an operator (`is`, `contains`, `is empty`, …) and a value, plus a remove button once applied. Filtering is server-side in table mode (composed into the query) and client-side in data mode. Set `hideFilter` to drop the filter UI entirely; opt individual columns out with `column.filterable: false`. |
| `typeRenderers` | `Record<string, (record: ListRecord, col: NowListColumn) => React.ReactNode>` | No | - | Map a column's `internalType` (e.g. `"boolean"`, `"glide_date_time"`) to a cell renderer, applied across every column of that type — the type- level equivalent of a column's own `render`. When both apply to the same column, the column's `render` wins (more specific). In table mode `internalType` comes from the list layout; in data mode it's whatever you set on the column yourself. |

### `NowListTableProps`

Table-mode props: the list fetches its own rows for `table`, with server-side sorting, filtering, grouping, and pagination.

Accepts every prop of `NowListCommonProps`.

### `NowListDataProps`

Data-mode props: the consumer supplies the rows and owns fetching. Sorting, filtering, and grouping are applied client-side.

Accepts every prop of `NowListCommonProps`.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowList.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NowList.types.generated.md -->
### `NowListColumn`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `field` | `string` | Yes | - | Field name on the record (key into `record.fields`). |
| `label` | `React.ReactNode` | No | - | Header label. Defaults to the field name. |
| `raw` | `boolean` | No | - | Show the raw stored value instead of the display value. |
| `render` | `(record: ListRecord) => React.ReactNode` | No | - | Fully custom cell renderer; receives the whole row. |
| `width` | `number \| string` | No | - | Fixed column width (e.g. `120` or `'20%'`). |
| `align` | `'start' \| 'center' \| 'end'` | No | - | Cell text alignment. Defaults to `start`. |
| `sortable` | `boolean` | No | - | Opt a column out of server-side sorting (table mode). Default sortable. |
| `groupable` | `boolean` | No | - | Opt a column out of the group-by header menu. In table mode this is inherited from the layout's `isGroupable` unless set explicitly; in data mode columns are groupable by default. Default groupable. |
| `filterable` | `boolean` | No | - | Opt a column out of the per-column filter row (see the list's `hideFilter` prop). Default filterable — set `false` to render an empty filter cell for this column instead of an operator/value control. |
| `internalType` | `string` | No | - | The column's underlying storage type (e.g. `string`, `integer`, `reference`), as reported by the list layout in table mode. Not meant to be set directly by consumers. |
| `isChoice` | `boolean` | No | - | Whether the list layout resolves this column against a `sys_choice` list (table mode only). Not implied by `internalType` — e.g. incident's `priority` and `state` report `internalType: "integer"` but are choice-backed. Drives whether the filter row fetches choice options and offers a dropdown (see `ColumnFilter`) — not meant to be set directly by consumers. |

### `NowListSort`

Sort state: a field and direction.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `field` | `string` | Yes | - | Field name to order by. |
| `dir` | `'asc' \| 'desc'` | Yes | - | Ascending or descending. |

### `NowListColumnsChangeEvent`

Passed to `onColumnsChange` alongside the new column list. Call `preventDefault()` to skip NowList's default save (`saveListColumns` — PATCH `/api/now/ui/personalize_columns/{table}`) and refetch. The default runs whenever `preventDefault()` isn't called, including when `onColumnsChange` itself is omitted.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `preventDefault` | `() => void` | Yes | - | Skip the default save + refetch. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Columns

`columns` is optional in either mode. Omitted, they're inferred — from the
platform's list layout in table mode, from the first row's fields in data mode
(minus `sys_id`).

Passing `columns` sets the order and lets you override individual settings, while
still inheriting each field's label from the layout unless you supply your own. So
this is a reordering, not a redefinition:

```tsx
columns={[
	{ field: "number", width: 120 },              // label comes from the layout
	{ field: "short_description", label: "Summary" }, // …unless you set it
]}
```

`render` gives a column a custom cell and receives the whole row, which is how you
put a [Badge](./Badge.md) or a link in a cell.

`typeRenderers` is the type-level equivalent: map an `internalType` (e.g.
`"boolean"`) to a cell renderer once, and it applies to every column of that
type instead of repeating a `render` per column.

```tsx
<NowList
	table="incident"
	columns={columns}
	typeRenderers={{
		boolean: (record, col) =>
			record.fields[col.field]?.value === "true" ? "Yes" : "No",
	}}
/>
```

When both apply to the same column, the column's own `render` wins — it's the
more specific override.

`internalType` and `isChoice` are populated from the layout in table mode, and
drive the filter row's behaviour there — not meant to be set by hand in that
mode. In data mode there's no layout to populate `internalType` automatically,
so if you want `typeRenderers` to apply there, set it yourself per column.

## Sorting, filtering, grouping, paging

All four exist in both modes; the difference is only where the work happens.

- **Sorting** — click a header. Table mode adds `ORDERBY` to the query; data mode
  sorts the rows you passed. `defaultSort` sets the initial state (table mode);
  omit it to follow the table's configured order. Opt a column out with
  `sortable: false`.
- **Filtering** — a per-column row of operator + value, shown by default and
  toggled from the toolbar. Table mode composes it into the query (debounced ~300ms
  so typing doesn't fetch per character); data mode filters locally, immediately.
  `hideFilter` removes the UI; `filterable: false` opts one column out.
- **Grouping** — `defaultGroupBy` buckets rows under collapsible headers. Table
  mode groups server-side, so each group's count is the true total across all
  pages, and the footer pages through *groups*; `pageSize` then means rows per
  group. Data mode groups the rows you passed.
- **Paging** — table mode only. `defaultLimit` sets the initial page size and
  `pageSizeOptions` fills the selector. `paginated={false}` drops the footer.

## Editing columns

Table mode only. The toolbar's gear icon opens "Edit columns", an
Available/Selected transfer list — every field on the table (fetched via
`fetchAvailableColumns` from `@servicenow/core-components`) on the left, the
columns currently shown on the right. The search box above filters both lists
at once, with a clear button once it has text. Click (Ctrl/Cmd- or
Shift-click for multiple) an item and use the `>`/`<` buttons to move it
between the two lists, and `↑`/`↓` to reorder the Selected list; double-click
or Enter transfers the focused item directly.

By default, saving persists the selection server-side (`saveListColumns` —
PATCH `/api/now/ui/personalize_columns/{table}`) and refetches, so the list
reflects it immediately:

```tsx
<NowList table="incident" view="itam_workspace" />
```

Pass `onColumnsChange` to observe the change, or call `event.preventDefault()`
to take over persistence yourself (e.g. to save it somewhere other than the
platform's personalization store). Either way, an explicit `columns` prop
still wins over whatever the dialog selected — update it in the callback if
you want the new selection to actually render. A field that was already in
`columns` keeps its existing definition (`render`, `width`, `align`, …) in
`newColumns`; only a field newly added from the dialog gets a bare
`{ field, label }`:

```tsx
<NowList
	table="incident"
	columns={columns}
	onColumnsChange={(newColumns, event) => {
		event.preventDefault();
		setColumns(newColumns);
	}}
/>
```

To build a custom column-selection UI instead of this dialog, call
`fetchAvailableColumns({ table: "incident" })` directly — it's the same field
list the dialog uses.

## Rows

`onRowClick` makes rows interactive and receives the whole record. Row keys use
the record's sys_id, falling back to the row's index when it's absent.

## Accessibility

- The list is a real `<table>`, so row and column relationships are announced.
  `caption` names it — pass one; a table with no caption is a table a screen-reader
  user has to infer from context.
- Rows made interactive by `onRowClick` are keyboard-activatable, so a keyboard user
  gets the same behaviour as a click.
- Sortable headers expose the current sort state, so the direction is announced
  rather than only shown by the caret.
- `emptyMessage` covers the zero-row state (default: "No records."). Say something
  useful for a filtered list — "No incidents match this filter" beats "No records".
