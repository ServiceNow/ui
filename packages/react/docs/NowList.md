# NowList

A record list styled like the ServiceNow Workspace list.

```ts
import { NowList } from "@servicenow/ui-react/NowList";
```

## When to use

- **Table mode** — to list records from a Glide table. The list fetches its own
  rows, and sorting, per-column filtering, grouping, and paging all happen
  server-side against the real result set.
- **Data mode** — to render rows you already have. The same UI, with filtering
  and grouping applied client-side over what you passed. Sorting and paging are
  yours to do before passing the rows.

The two are mutually exclusive at the type level: `table` and `records` can't both
be passed. This mirrors [NowForm](./NowForm.md)'s two modes.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/NowList.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/NowList.example.tsx -->
```tsx
import { Badge } from "@servicenow/ui-react/Badge";
import { NowList } from "@servicenow/ui-react/NowList";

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
| `columns` | `NowListColumn[]` | No | - | Columns to render, in order. When omitted, they're inferred — from the list layout in table mode, from the first row's fields in data mode. In table mode this is the default layout: a selection the user saves in the "Edit columns" dialog replaces it (see `onColumnsChange`). |
| `className` | `string` | No | - | Extra class on the list root. |
| `caption` | `React.ReactNode` | No | - | Accessible list title, shown above the table. |
| `onRowClick` | `(record: ListRecord) => void` | No | - | Called when a row is clicked or activated via keyboard. Makes rows interactive. Clicks and keys on a control inside the row (a button, link or input in a custom cell), or in content a cell opens (a dialog or menu), don't trigger it. |
| `emptyMessage` | `React.ReactNode` | No | `"No records."` | Shown when there are zero rows. |
| `defaultGroupBy` | `string` | No | - | Group rows by a field, rendering each distinct value as a collapsible section with a header and row count. Table mode: grouping is server-side (a `GROUPBY` clause), so each group's count is the true total across all matching rows, and the footer pages through the groups (total from the layout's `groupCount`); the size selector sets how many rows show per group. Data mode: grouping is client-side over the supplied rows. Either way the label is the field's display value. |
| `hideFilter` | `boolean` | No | `false` | Hide per-column filtering. By default the list shows a filter row below the header (toggleable via the "Show/Hide filters" toolbar button) where each column gets an operator (`is`, `contains`, `is empty`, …) and a value, plus a remove button once applied. Filtering is server-side in table mode (composed into the query) and client-side in data mode. Set `hideFilter` to drop the filter UI entirely; opt individual columns out with `column.filterable: false`. |
| `typeRenderers` | `Record<string, (record: ListRecord, col: NowListColumn, list: NowListCellContext) => React.ReactNode>` | No | - | Map a column's `internalType` (e.g. `"boolean"`, `"glide_date_time"`) to a cell renderer, applied across every column of that type — the type- level equivalent of a column's own `render`. When both apply to the same column, the column's `render` wins (more specific). In table mode `internalType` comes from the list layout; in data mode it's whatever you set on the column yourself. |

### `NowListTableProps`

Table-mode props: the list fetches its own rows for `table`, with server-side sorting, filtering, grouping, and pagination.

Also accepts every prop of `NowListCommonProps`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Glide table name. The list fetches its own rows. |
| `query` | `string` | No | - | Encoded query (`sysparm_query`), e.g. `active=true`. |
| `defaultLimit` | `number` | No | `50` | Initial page size (rows per fetch). The "records per page" selector changes it thereafter. |
| `fields` | `string[]` | No | - | Restrict fetched fields. Defaults to the `columns` fields (+ sys_id). |
| `view` | `string` | No | - | List view whose layout (columns and labels) applies. Falls back to the platform default when omitted. |
| `defaultSort` | `NowListSort` | No | - | Initial sort. Clicking a column header changes it (server-side). When omitted, the list follows the table's configured default order. |
| `errorMessage` | `React.ReactNode` | No | - | Replaces the default "Couldn't load this list." when a load fails. The underlying failure is never rendered — it reaches you via `onError`. |
| `onError` | `(event: ListErrorEvent) => void` | No | - | Called when a load fails, with the raw failure for logging or your own messaging. The list shows its own banner for this; call `event.preventDefault()` to suppress it if you're presenting the error yourself. With no handler attached, the failure is logged to the console so it isn't lost. |
| `paginated` | `boolean` | No | `true` | Show the pager footer + page through results. |
| `pageSizeOptions` | `number[]` | No | `[10, 20, 50, 100]` | Options for the "records per page" selector. |
| `onColumnsChange` | `(columns: NowListColumn[], event: NowListColumnsChangeEvent) => void \| Promise<void>` | No | - | Fired with the new column list when the user saves the "Edit columns" dialog (table mode). By default NowList persists the selection (`saveListColumns` — PATCH `/api/now/ui/personalize_columns/{table}`), refetches, and renders it in place of the `columns` prop, keeping each declared column's `render`, `width` and the rest. Call `event.preventDefault()` to take over persistence yourself — `columns` then stays in control, so apply the new selection there if you want it to render. `fetchAvailableColumns` from `@servicenow/ui-sdk` fetches the same field list, for building a custom picker. |

### `NowListDataProps`

Data-mode props: the consumer supplies the rows and owns fetching, sorting, and paging. Filtering and grouping are applied client-side.

Also accepts every prop of `NowListCommonProps`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `records` | `ListRecord[]` | Yes | - | Pre-fetched rows in `ListRecord` shape. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowList.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NowList.types.generated.md -->
### `NowListCellContext`

Passed to a column's `render` and to `typeRenderers`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `refetch` | `() => void` | Yes | - | Re-fetch the list, keeping its page, sort and filters — e.g. after a row's delete button removes the record. Table mode only; a no-op in data mode, where you update `records` yourself. |

### `NowListColumn`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `field` | `string` | Yes | - | Field name on the record (key into `record.fields`). |
| `label` | `React.ReactNode` | No | - | Header label. Defaults to the field name. |
| `raw` | `boolean` | No | - | Show the raw stored value instead of the display value. |
| `render` | `(record: ListRecord, list: NowListCellContext) => React.ReactNode` | No | - | Fully custom cell renderer; receives the whole row and the list's context. |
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

Passed to `onColumnsChange` alongside the new column list. Call `preventDefault()` to skip NowList's default save (`saveListColumns` — PATCH `/api/now/ui/personalize_columns/{table}`), refetch, and re-render. The default runs whenever `preventDefault()` isn't called, including when `onColumnsChange` itself is omitted.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `preventDefault` | `() => void` | Yes | - | Skip the default save, refetch and re-render. |

### `ListErrorEvent`

Passed to `onError`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | The table whose load failed. |
| `error` | `string` | Yes | - | The raw failure from the data layer — diagnostic, not user-facing copy. |
| `preventDefault` | `() => void` | Yes | - | Skip the list's own default error banner for this failure. |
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

Filtering and grouping exist in both modes; sorting and paging are table mode only.

- **Sorting** — table mode only: click a header to add `ORDERBY` to the query.
  `defaultSort` sets the initial state; omit it to follow the table's configured
  order. Opt a column out with `sortable: false`. In data mode the headers aren't
  clickable — pass the rows in the order you want.
- **Filtering** — a per-column row of operator + value, shown by default and
  toggled from the toolbar. Table mode composes it into the query (debounced ~300ms
  so typing doesn't fetch per character); data mode filters locally, immediately.
  `hideFilter` removes the UI; `filterable: false` opts one column out.
- **Grouping** — `defaultGroupBy` buckets rows under collapsible headers. Table
  mode groups server-side, so each group's count is the true total across all
  pages, and the footer pages through *groups*; the page size (`defaultLimit` / the
  size selector) then means rows per group. Data mode groups the rows you passed.
- **Paging** — table mode only. `defaultLimit` sets the initial page size and
  `pageSizeOptions` fills the selector. `paginated={false}` drops the footer.

## Editing columns

Table mode only. The toolbar's gear icon opens "Edit columns", an
Available/Selected transfer list — every field on the table (fetched via
`fetchAvailableColumns` from `@servicenow/ui-sdk`) on the left, the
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

This holds with an explicit `columns` prop too: `columns` is the default
layout, and a saved selection replaces which columns render and in what order.
A field that was already in `columns` keeps its definition (`render`, `width`,
`align`, …); a field newly added from the dialog renders with the layout's
label.

Pass `onColumnsChange` to observe the change, or call `event.preventDefault()`
to take over persistence yourself (e.g. to save it somewhere other than the
platform's personalization store). Calling it also leaves `columns` in control,
so apply the new selection there if you want it to render. The same rule
applies to `newColumns`: a field already in `columns` arrives with its existing
definition, and only a newly added one gets a bare `{ field, label }`:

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

Buttons, links and inputs in a custom cell act on their own: clicking one, or
pressing Enter on it, doesn't also open the row. Neither does content a cell
opens, like a confirmation dialog.

### Row actions

For per-row actions, add a render-only column. Its `field` names no table field,
so turn off sorting, grouping and filtering for it. `render`'s second argument is
the list's context: call `list.refetch()` after a change, and the list reloads
with its page, sort and filters intact.

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/NowListRowActions.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/NowListRowActions.example.tsx -->
```tsx
import type { ListRecord, NowListCellContext } from "@servicenow/ui-react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@servicenow/ui-react/AlertDialog";
import { Button } from "@servicenow/ui-react/Button";
import { useGlideDelete } from "@servicenow/ui-react/hooks/useGlideDelete";
import { NowList } from "@servicenow/ui-react/NowList";

function RowActions({
	record,
	list,
}: {
	record: ListRecord;
	list: NowListCellContext;
}) {
	const sysId = record.sysId ?? "";
	const { remove, status, error } = useGlideDelete("incident", sysId);
	const number = record.fields.number?.displayValue;

	return (
		<>
			<Button
				size="sm"
				variant="secondary"
				onClick={() => window.location.assign(`/incident.do?sys_id=${sysId}`)}
			>
				Edit
			</Button>
			<AlertDialog>
				<AlertDialogTrigger asChild>
					<Button size="sm" variant="negative" disabled={status === "deleting"}>
						Delete
					</Button>
				</AlertDialogTrigger>
				<AlertDialogContent>
					<AlertDialogTitle>Delete {number}?</AlertDialogTitle>
					<AlertDialogDescription>This can't be undone.</AlertDialogDescription>
					<AlertDialogFooter>
						<AlertDialogCancel asChild>
							<Button variant="secondary">Cancel</Button>
						</AlertDialogCancel>
						<AlertDialogAction asChild>
							<Button
								variant="primary"
								onClick={() =>
									// `remove` rejects on failure (shown via `error` below), so
									// the list only reloads once the record is gone.
									remove().then(
										() => list.refetch(),
										() => {},
									)
								}
							>
								Delete
							</Button>
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
			{error ? <span role="alert">{error.message}</span> : null}
		</>
	);
}

export default function Example() {
	return (
		<NowList
			table="incident"
			caption="Incidents"
			onRowClick={(r) => console.log("open", r.sysId)}
			columns={[
				{ field: "number", label: "Number" },
				{ field: "short_description", label: "Summary" },
				// Render-only: there's no `actions` field to sort, group or filter by.
				{
					field: "actions",
					label: "Actions",
					sortable: false,
					groupable: false,
					filterable: false,
					render: (record, list) => <RowActions record={record} list={list} />,
				},
			]}
		/>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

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
