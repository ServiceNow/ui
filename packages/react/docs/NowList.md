# NowList

`NowList` is a record list styled like the ServiceNow Workspace list, with a toolbar, a per-column
filter row and, in table mode, a pager.

It renders a `<table>` inside a `div.ds-list` root.

The unstyled entry is `@servicenow/ui-react/unstyled/NowList`.

A `NowInstanceProvider` imported from the root barrel does not reach this subpath entry. Import the provider and `NowList` together from one barrel: `@servicenow/ui-react`, or `@servicenow/ui-react/unstyled` for unstyled components. See [import paths](./ImportPaths.md).

## When to use

- **Table mode** (`table`): list records from a Glide table. NowList fetches
  its own rows. Sorting, filtering, grouping and paging run server-side.
- **Data mode** (`records`): render rows you already have. Filtering and
  grouping run client-side over those rows. You sort them, and no pager renders.

Alternatives:

- [useGlideList](./useGlideList.md): the hook table mode calls. Use it for your
  own list UI (cards, a chart, a picker) over the same data.
- [NowForm](./NowForm.md): one record, not a list.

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
				// Opt one column out of header sorting.
				{ field: "sys_updated_on", label: "Updated", sortable: false },
			]}
			onRowClick={(record) => console.log("open", record.sysId)}
		/>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

Data mode takes rows in the `ListRecord` shape:

```tsx
import type { ListRecord } from "@servicenow/ui-react";

const records: ListRecord[] = [
	{
		sysId: "a1b2…",
		fields: {
			number: { value: "INC0010001", displayValue: "INC0010001" },
			priority: { value: "1", displayValue: "1 - Critical" },
		},
	},
];

<NowList records={records} caption="Search results" />;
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
| `onRowClick` | `(record: ListRecord) => void` | No | - | Called when a row is clicked, or focused and activated with Enter or Space. Makes every row a tab stop. Clicks and keys on a control inside the row (a button, link or input in a custom cell), or in content a cell opens (a dialog or menu), don't trigger it. |
| `emptyMessage` | `React.ReactNode` | No | `"No records."` | Shown when there are zero rows. |
| `defaultGroupBy` | `string` | No | - | Group rows by a field, rendering each distinct value as a collapsible section with a header and row count. Table mode: grouping is server-side (a `GROUPBY` clause), so each group's count is the true total across all matching rows, and the footer pages through the groups (total from the layout's `groupCount`); the size selector sets how many rows show per group. Data mode: grouping is client-side over the supplied rows. Either way the label is the field's display value, and groups start collapsed. Read on mount only. In table mode, when this prop is omitted, a `GROUPBY` in `query` sets the group. Each column header's menu changes the grouping. |
| `hideFilter` | `boolean` | No | `false` | Hide per-column filtering. By default the list shows a filter row below the header (toggleable via the "Show/Hide filters" toolbar button) where each column gets an operator (`is`, `contains`, `is empty`, …) and a value, plus a remove button once applied. Filtering is server-side in table mode (composed into the query) and client-side in data mode. Set `hideFilter` to drop the filter UI entirely; opt individual columns out with `column.filterable: false`. |
| `keepFilterRowMounted` | `boolean` | No | - | Keep the filter row mounted while the "Hide filters" toolbar button has it hidden, so CSS can animate it closed. While hidden the row gets `data-state="closed"`, `inert` and `aria-hidden`, so it's unreachable but still rendered: your CSS must collapse it. When the leading gutter column only exists for the filter row, the table also gets `data-gutter-collapsed`. Off, the row and that gutter unmount when hidden. On by default from `@servicenow/ui-react`, whose CSS animates the row. Off by default from `@servicenow/ui-react/unstyled`, which ships no CSS. |
| `typeRenderers` | `Record<string, (record: ListRecord, col: NowListColumn, list: NowListCellContext) => React.ReactNode>` | No | - | Map a column's `internalType` (e.g. `"boolean"`, `"glide_date_time"`) to a cell renderer, applied across every column of that type — the type- level equivalent of a column's own `render`. When both apply to the same column, the column's `render` wins (more specific). In table mode `internalType` comes from the list layout; in data mode it's whatever you set on the column yourself. |

### `NowListTableProps`

Table-mode props: the list fetches its own rows for `table`, with server-side sorting, filtering, grouping, and pagination.

Also accepts every prop of `NowListCommonProps`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Glide table name. The list fetches its own rows. |
| `query` | `string` | No | - | Encoded query (`sysparm_query`), e.g. `active=true`. An `ORDERBY` in the query sets the initial order. A header click replaces it. Without `defaultGroupBy`, a `GROUPBY` in the query sets the group, also when `query` changes, until the user picks a group from a column menu. |
| `defaultLimit` | `number` | No | `50` | Initial page size (rows per fetch). The "records per page" selector changes it thereafter. |
| `fields` | `string[]` | No | - | Restrict fetched fields. Defaults to the `columns` fields, or to the user's saved "Edit columns" selection. When set, it also restricts that selection: a column the user adds outside `fields` renders empty. `record.sysId` is populated either way. |
| `view` | `string` | No | - | List view whose layout (columns and labels) applies. Falls back to the platform default when omitted. |
| `defaultSort` | `NowListSort` | No | - | Initial sort. Clicking a column header changes it (server-side). When omitted, the list follows the table's configured default order. |
| `errorMessage` | `React.ReactNode` | No | - | Replaces the default "Couldn't load this list." when a load fails. The underlying failure is never rendered — it reaches you via `onError`. |
| `onError` | `(event: ListErrorEvent) => void` | No | - | Called once per distinct load failure, with the raw failure for logging or your own messaging. The list shows its own banner for this; call `event.preventDefault()` to suppress it if you're presenting the error yourself. With no handler attached, the failure is logged to the console so it isn't lost. |
| `hidePagination` | `boolean` | No | - | Hide the pager footer and show only the first page of results. |
| `pageSizeOptions` | `number[]` | No | `[10, 20, 50, 100]` | Options for the "records per page" selector. The current page size is always offered too, even when it isn't listed. |
| `onColumnsChange` | `(columns: NowListColumn[], event: NowListColumnsChangeEvent) => void \| Promise<void>` | No | - | Fired with the new column list when the user saves the "Edit columns" dialog (table mode). NowList awaits this callback first. By default it then persists the selection (`saveListColumns`, a PATCH to `/api/now/ui/personalize_columns/{table}`), refetches, and renders it in place of the `columns` prop, keeping each declared column's `render`, `width` and the rest. Call `event.preventDefault()` to take over persistence yourself: `columns` then stays in control, so apply the new selection there if you want it to render. If the callback throws, the dialog stays open and shows the error. `fetchAvailableColumns` from `@servicenow/ui-sdk` fetches the same field list, for building a custom picker. |
| `onLoadingChange` | `(loading: boolean) => void` | No | - | Called with `true` when loading starts and `false` when it settles (table mode). |
| `ref` | `React.Ref<NowListHandle>` | No | - | Ref whose `reload()` reloads the list (table mode). |

### `NowListDataProps`

Data-mode props: the consumer supplies the rows and owns fetching, sorting, and paging. Filtering and grouping are applied client-side.

Also accepts every prop of `NowListCommonProps`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `records` | `ListRecord[]` | Yes | - | Pre-fetched rows in `ListRecord` shape. |
<!-- MARKDOWN-AUTO-DOCS:END -->

- **Mode selection:** NowList uses table mode when `table` is a string, and data
  mode otherwise. The types forbid table-mode props (`query`, `defaultLimit`,
  `onError`, …) next to `records`.
- **`className`** lands on the `div.ds-list` root. NowList takes no `ref` and
  drops unknown props: nothing else reaches the DOM.
- **`default*` props are initial values.** `defaultSort`, `defaultLimit` and
  `defaultGroupBy` seed internal state on mount. NowList ignores later changes. To
  reset the list, change its `key`.
- **`fields` wins over the "Edit columns" dialog.** With `fields` set, the
  request stays restricted to `fields`. A column the user adds in the dialog
  then renders empty cells.
- **`record.sysId`** is always set in table mode, whether or not `fields` lists
  `sys_id`.

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowList.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NowList.types.generated.md -->
### `NowListCellContext`

Passed to a column's `render` and to `typeRenderers`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `reload` | `() => Promise<void>` | Yes | - | Re-fetch the list, keeping its page, sort and filters — e.g. after a row's delete button removes the record. Table mode only; a no-op in data mode, where you update `records` yourself. Resolves when the fetch settles; never rejects. |

### `NowListColumn`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `field` | `string` | Yes | - | Field name on the record (key into `record.fields`). |
| `label` | `React.ReactNode` | No | - | Header label. Defaults to the layout's label in table mode, and to the field name otherwise. |
| `raw` | `boolean` | No | - | Show the raw stored value instead of the display value. |
| `render` | `(record: ListRecord, list: NowListCellContext) => React.ReactNode` | No | - | Fully custom cell renderer; receives the whole row and the list's context. |
| `width` | `number \| string` | No | - | Fixed column width (e.g. `120` or `'20%'`). |
| `align` | `'start' \| 'center' \| 'end'` | No | - | Cell text alignment. Defaults to `start`. |
| `sortable` | `boolean` | No | - | Whether the column drives server-side sorting (table mode). Omitted, it inherits the list layout's `sortable`, which is `true` unless the platform marks the column unsortable. Set `false` to opt the column out, or `true` to override the layout. Data mode never sorts. |
| `groupable` | `boolean` | No | - | Whether the column offers group-by in its header menu. Omitted, it inherits the list layout's `isGroupable` in table mode (`true` unless the platform marks the column ungroupable) and is `true` in data mode. Set `false` to opt the column out, or `true` to override the layout. |
| `filterable` | `boolean` | No | `true` | Opt a column out of the per-column filter row (see the list's `hideFilter` prop). Set `false` to render an empty filter cell for this column instead of an operator/value control. |
| `internalType` | `string` | No | - | The column's underlying storage type (e.g. `string`, `integer`, `reference`). Table mode takes it from the list layout for each column the layout returns, and keeps your value for any other column. In data mode, set it yourself if you want `typeRenderers` to apply. |
| `isChoice` | `boolean` | No | - | Whether the list layout resolves this column against a `sys_choice` list (table mode only). Not implied by `internalType` — e.g. incident's `priority` and `state` report `internalType: "integer"` but are choice-backed. Drives whether the filter row fetches choice options and offers a checklist instead of a text filter. Table mode takes it from the layout for each column the layout returns, and keeps your value for any other column. |
| `referenceDisplayField` | `string` | No | - | The reference target's display field (such as `name`), which table-mode typed filter text matches. |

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

### `NowListHandle`

The object the `ref` prop receives in table mode.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `reload` | `() => Promise<void>` | Yes | - | Re-fetches with the current page, sort and filters. Resolves when the fetch settles. Never rejects. |

### `ListErrorEvent`

Passed to `onError`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | The table whose load failed. |
| `error` | `string` | Yes | - | The raw failure from the data layer — diagnostic, not user-facing copy. |
| `preventDefault` | `() => void` | Yes | - | Skip the list's own default error banner for this failure. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Columns

Omit `columns` and NowList infers them:

| Mode | Source | Label |
| --- | --- | --- |
| Table mode | The list layout for `table` and `view` | Layout label |
| Data mode | The first row's fields, minus `sys_id` | Field name |

Passing `columns` sets which fields render and in what order. In table mode each
declared column still inherits `label`, `sortable` and `groupable` from the
layout unless you set them. For each column the layout returns, `internalType` and
`isChoice` come from the layout. For a column the layout doesn't return, NowList
keeps your values:

```tsx
columns={[
	{ field: "number", width: 120 },                  // label from the layout
	{ field: "short_description", label: "Summary" }, // explicit label
]}
```

A cell renders the first of these that applies:

1. The column's `render(record, list)`.
2. `typeRenderers[column.internalType](record, column, list)`.
3. `fields[field].value` if `raw` is set, else `displayValue` (falling back to
   `value` when blank).
4. An empty cell when the record has no such field.

Use `typeRenderers` to format every column of one `internalType` at once:

```tsx
<NowList
	table="incident"
	typeRenderers={{
		boolean: (record, col) =>
			record.fields[col.field]?.value === "true" ? "Yes" : "No",
	}}
/>
```

In data mode no layout supplies `internalType`. If you want `typeRenderers` to
apply there, set `internalType` on each column yourself.

A reference field points to another record. Its cell value carries a `link`, so
the cell gets `data-reference` and renders link-colored. A custom renderer turns
that off.

## Sorting, filtering, grouping, paging

| Feature | Table mode | Data mode |
| --- | --- | --- |
| Sorting | Server-side `ORDERBY` from header clicks | None: rows render in the order you pass |
| Filtering | Server-side, composed into the query; typed text applies on Enter | Client-side, on every keystroke |
| Grouping | Server-side `GROUPBY`, true per-group totals | Client-side over the filtered rows |
| Paging | Pager footer, `limit`/`offset` per fetch | None: every row renders |

In table mode NowList builds the query as `query`, then the filter clauses, then
`GROUPBY`, then `ORDERBY`, joined with `^`. The instance uses only the first
`GROUPBY`. A second `ORDERBY` breaks ties in the first. NowList always removes a
`GROUPBY` from `query`. [Grouping](#grouping) describes how that field sets the
group. Once a sort is set, NowList also removes every `ORDERBY` from `query`, as
the platform list does on a header click. A header click therefore drops a
tie-breaker `ORDERBY` in `query`.

The page and the total are whatever the instance returns for that query.
Server-side rules on the table, such as query business rules, are server behavior
the library doesn't control.

### Sorting

NowList sorts in table mode only. A sortable header renders its label as a
`<button>`:

- The first click on a header sorts that field ascending, including the field
  the table's default order uses. On the `defaultSort` field, the first click
  flips `defaultSort.dir` instead.
- Each further click on the same header toggles `asc`/`desc`.
- Every sort change returns to the first page.

Until the user clicks, NowList applies `defaultSort`. Without `defaultSort`, it
uses an `ORDERBY` in `query`. If `query` has none, it uses the table's configured
default order. Either way, it marks that column's header as sorted. A header click
replaces the `ORDERBY` in `query`.
Set `sortable: false` to opt a column out. In table mode a column's
`sortable` defaults to the layout's value.

### Filtering

The filter row shows below the header by default. The toolbar's "Hide filters"
button hides the row but keeps the filters applied. `hideFilter` removes the
filter UI and the cell actions. `filterable: false` leaves one column's filter
cell empty.

The styled build animates the row open and closed, so it keeps the row mounted
while hidden. The unstyled build unmounts it instead. To animate it with your
own CSS, pass `keepFilterRowMounted`: the hidden row then gets
`data-state="closed"`, `inert` and `aria-hidden`, and your CSS must collapse
it.

Each filterable column gets an operator and a value. The column's
`internalType` picks the operators, in the platform's order, from the ones
below (see `getListFilterOperatorsForType`). A column starts on `contains` when
its menu has it, else on the menu's first operator. A type that the platform
doesn't list, such as `password`, gets `is` and `is not`, as on the platform.
A column with no `internalType` gets the text operators. A menu that has only
`is empty` and `is not empty`, such as an attachment's, starts on "Choose
operator" and applies the operator you pick. When a cell action applies an
operator that the menu doesn't have, the menu shows it at the end.

| Operator | Encoded query | Value |
| --- | --- | --- |
| `is` | `=` | Text, or true / false for a boolean |
| `is not` | `!=` | Text, or true / false for a boolean |
| `starts with` | `STARTSWITH` | Text |
| `ends with` | `ENDSWITH` | Text |
| `contains` | `LIKE` | Text |
| `does not contain` | `NOT LIKE` | Text |
| `is empty` | `ISEMPTY` | None |
| `is not empty` | `ISNOTEMPTY` | None |
| `on` | `ON` | Date |
| `not on` | `NOTON` | Date |
| `before` | `<` | Date |
| `after` | `>` | Date |
| `between` | `BETWEEN` | Two dates |

The date operators are for date columns, such as `glide_date` and
`glide_date_time`. They take a date from the browser's date picker, which
shows it in the browser's format rather than the user's ServiceNow date format.
They match whole days in the user's time zone: in table mode NowList sends
each date through `gs.dateGenerate`, as the platform's own list filter does.
`between` includes both days. NowList doesn't offer the platform's relative
dates, such as "Today" or "Last 7 days", or a time of day.

NowList skips a filter with a blank value, or a date filter without a whole
date. In table mode NowList applies typed text when you press Enter, as the
platform's column search does. Typing and moving focus away do not send a query.
A picked value, such as a date from the browser's date picker, true / false or
a checked choice, applies at once. A typed date applies when you press Enter or
move focus out of its date fields. Each filter change returns to the first page.

NowList sends the typed value as literal text. Each `^` goes out as `^^`, so
`a^ORactive=false` matches only that text. A value that contains `^GROUPBY` is
the one exception; see [Caveats](#caveats). How the instance matches the value
against a choice field is server behavior the library doesn't control.

A reference column stores a sys_id, so in table mode NowList matches typed text
against the target table's display field, as the platform's column search does.
For example, `is Openspace` on `assignment_group` sends
`assignment_group.name=Openspace`. The layout supplies the display field as the
column's `referenceDisplayField`. `is empty`, `is not empty`, "Show matching",
and "Filter out" test the reference itself.

In data mode NowList filters on every keystroke. Text operators compare
case-insensitively against both `value` and `displayValue`. `is empty` and
`is not empty` test `value` only. Date operators compare the date that `value`
starts with (`YYYY-MM-DD`), as stored, with no time zone conversion.

**Choice columns** (table mode, `isChoice` from the layout) replace the operator
and text box with a checklist. It offers "Select all" and "Select none" and
applies an `in` filter of the checked raw values, comma-joined. NowList fetches
the options for all choice columns in one batch when the list mounts. A column
whose choice list comes back empty keeps the text input.

**Cell actions:** every filterable cell with a value has a "Cell actions" menu.
"Show matching" applies `is` with the cell's raw value, and "Filter out" applies
`is not`. Both replace any existing filter on that column.

The "Show/Hide filters" button shows a badge with the applied-filter count.
While a filter is applied, the filter row's leading cell holds "Clear all
filters".

### Grouping

`defaultGroupBy` groups rows by a field on mount. In table mode, without
`defaultGroupBy`, a `GROUPBY` in `query` sets the group. A new `query` sets it
again. Each groupable column's "Column options" menu offers "Group by {label}".
The grouped column's menu offers "Ungroup by {label}" instead. After the user
picks a group from a menu, `query` no longer changes the group.

Set `groupable: false` to drop a
column's menu. In table mode `groupable` defaults to the layout's value.

Each group renders as its own `<tbody>`, headed by a toggle button with the
group's display value and row count. NowList labels a blank value `(empty)`. Groups
start collapsed, and they collapse again whenever the grouped field changes. A
button in the header's leading cell expands or collapses every group.

| Detail | Table mode | Data mode |
| --- | --- | --- |
| Group count | True total across all matching rows | Rows in the group, after filtering |
| Group order | Server order | First-seen order of the rows you pass |
| Pager | Pages through groups ("Showing 1-20 of 34 groups") | None |
| Size selector | Rows per group ("rows per group") | None |

In table mode, changing the grouping returns to the first page. The platform pages groups by its own fixed window, which the size selector does not change.
NowList learns that window from the first page that has more groups to come.

### Paging

NowList pages in table mode unless `hidePagination` is set. The
footer shows "Showing {from}-{to} of {total}" plus first, previous, numbered,
next and last buttons:

- Above 7 pages, the numbered buttons collapse to the first, last and current
  page and its neighbors, with `…` gaps.
- With an unknown total, the "of {total}" text, the numbered buttons and the
  last-page button drop out. Next stays enabled while a page comes back full.
- The size selector lists `pageSizeOptions` plus the current page size. A size
  change returns to the first page.
- At zero results on the first page, only the "Showing 0-0" text remains.

## Editing columns

Table mode only. The toolbar's "Edit columns" button opens a dialog with two
listboxes.

"Available" lists every field on the table (from
`fetchAvailableColumns` in `@servicenow/ui-sdk`). "Selected" lists the columns
shown now. A "Find a column" box filters both lists by label or field name.

| Action | Mouse | Keyboard (listbox focused) |
| --- | --- | --- |
| Select one | Click | Up/Down Arrow |
| Toggle one | Ctrl/Cmd-click | Space |
| Select a range | Shift-click | Shift+Up/Down Arrow |
| Move picks to the other list | "Add to selected columns" / "Remove from selected columns" buttons | Right Arrow (in Available), Left Arrow (in Selected) |
| Move one item | Double-click | Enter |
| Reorder Selected | "Move up" / "Move down" buttons | Tab to the same buttons |

After a transfer, focus moves to the destination list with the moved items
selected. Save stays disabled while Selected is empty. "Cancel" closes the
dialog without saving.

Save runs in this order:

1. NowList awaits `onColumnsChange(newColumns, event)`, if you pass it.
2. If the handler called `event.preventDefault()`, the dialog closes. Nothing
   else happens.
3. Otherwise NowList calls `saveListColumns` (PATCH
   `/api/now/ui/personalize_columns/{table}` with `view`). It then refetches and
   renders the saved selection in place of `columns`.

In `newColumns`, a field that was already shown keeps its full definition
(`render`, `width`, `align`, …). A newly added field arrives as `{ field, label }`.
A render-only column (no field on the table) stays in the selection, but NowList leaves
it out of the PATCH.

If `onColumnsChange` throws or the save rejects, the dialog stays open and shows
"Couldn't save columns: {message}". If the field list fails to load, Available
shows "Couldn't load the field list: {message}".

The default save needs no props:

```tsx
<NowList table="incident" view="itam_workspace" />
```

To persist the selection yourself, call `preventDefault()` and feed the result
back into `columns`. With `preventDefault()`, `columns` stays in control:

```tsx
import type { NowListColumn } from "@servicenow/ui-react";

const [columns, setColumns] = React.useState<NowListColumn[]>(initialColumns);

<NowList
	table="incident"
	columns={columns}
	onColumnsChange={(newColumns, event) => {
		event.preventDefault();
		setColumns(newColumns); // and save it wherever you store preferences
	}}
/>;
```

A saved selection lasts for the life of the component. If `columns` is set, a
remounted list renders `columns` again. If `columns` is omitted, the layout
request runs again, and whether it reflects the saved selection is server behavior
the library doesn't control. To build your own picker, call
`fetchAvailableColumns({ table: "incident" })`, which returns the dialog's
field list.

## Rows

`onRowClick` makes every row a tab stop (`tabIndex={0}`, `data-clickable`).
Click, Enter or Space on the row calls `onRowClick(record)`. Row keys use
`record.sysId`, falling back to the row index.

NowList ignores events that start on a control inside the row. Controls are
`button`, `a[href]`, `input`, `select`, `textarea`, `[role=button]` and
`[role=menuitem]`. It also ignores events React bubbles up from portaled
content a cell opens, such as a dialog or a menu.

### Row actions

For per-row actions, add a render-only column. Its `field` names no table field,
so set `sortable`, `groupable` and `filterable` to `false`.

`render` receives the
list context as its second argument. In table mode `list.reload()` reloads the
current page with its sort and filters. In data mode it does nothing: update
`records` instead.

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
										() => list.reload(),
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

## Loading, empty and errors

| State | What renders |
| --- | --- |
| First load (table mode) | The root with `aria-busy="true"`, the caption, and a skeleton table hidden from assistive tech: one column per `columns` entry (4 without it) and up to 10 rows. The styled CSS keeps the skeleton hidden for its first 200 ms. The live region announces "Loading…". |
| Refetch (page, sort, filter, `reload()`) | The previous rows stay. The root gets `data-loading` and `aria-busy="true"`, and a progress bar shows. |
| Zero rows | Headers and filter row stay (except in one data-mode case, see Caveats). One spanning body row shows `emptyMessage` (default "No records."). |
| Load failure (table mode) | The caption and a `negative` [NotificationMessage](./NotificationMessage.md) with `errorMessage` or "Couldn't load this list.". The table, toolbar, filter row and pager don't render. |

On a load failure NowList calls `onError` once per distinct error string. Call
`event.preventDefault()` to hide the banner; the caption stays. Without
`onError`, NowList logs `[ui-react] NowList failed to load {table}: {error}`
with `console.error`. The raw error never renders.

The list recovers when a prop that feeds the request changes, such as `query`.
NowList renders no retry control in the error state.

### Observing and reloading the list

In table mode, `onLoadingChange` fires once each time loading starts or settles.

Pass a `ref` to call `reload()`. The promise resolves when the fetch settles. It also resolves after a failure, and the failure still goes to `onError`. The promise never rejects.

```tsx
import { Button } from "@servicenow/ui-react/Button";
import { NowList, type NowListHandle } from "@servicenow/ui-react/NowList";
import { useRef, useState } from "react";

export default function Example() {
	const listRef = useRef<NowListHandle>(null);
	const [busy, setBusy] = useState(false);

	return (
		<>
			<Button disabled={busy} onClick={() => listRef.current?.reload()}>
				Refresh
			</Button>
			<NowList
				table="sc_req_item"
				caption="Requested items"
				ref={listRef}
				onLoadingChange={setBusy}
			/>
		</>
	);
}
```

## Accessibility

- **Name:** pass `caption`. The `<table>` takes its name from the caption
  through `aria-labelledby`. Without `caption` the table has no accessible name.
- **Headers:** each column header `<th>` has `scope="col"`. The active sort header has
  `aria-sort="ascending"` or `"descending"`, other sortable headers `"none"`.
  Non-sortable headers have no `aria-sort`.
- **Rows:** a clickable row stays a plain table row with `tabIndex={0}`, not a
  button. It has no role that marks it as actionable. If opening the record
  matters, also render a link in a cell.
- **Live region:** a polite, atomic live region announces "Loading…", "0
  records", "{n} of {total} records" (table mode, known total) or "{n} records".
  The styled CSS hides it visually. With the unstyled entry, hide
  `.ds-list__sr-status` yourself.
- **Errors:** the error banner carries `role="alert"`.
- **Toolbar:** "Refresh", "Edit columns" and "Show/Hide filters" are icon-only
  buttons named by `aria-label`, with a 300 ms tooltip. The filter toggle sets
  `aria-pressed`.
- **Filter controls:** each is named after its column, for example "Filter operator for
  Priority", "Filter value for Priority", "Clear Priority filter". The clear
  button shows its name as a 300 ms tooltip. When `label` isn't a string, the
  name uses the field name.
- **Menus:** "Column options for {column}" and "Cell actions for {column}" are
  named after their column, with the same fallback to the field name. Both are
  [DropdownMenu](./DropdownMenu.md) triggers. The styled CSS shows them only on
  hover or focus, but both stay in the tab order. Every filterable cell with a
  value adds one tab stop.
- **Groups and pager:** group toggles and the expand-all button set
  `aria-expanded`. The pager is a `<nav aria-label="Pagination">`. The current
  page button has `aria-current="page"`. The size selector is named "Records per
  page", or "Rows per group" while grouped.
- **Edit columns:** the dialog is a [Dialog](./Dialog.md). Its listboxes are
  `role="listbox"` with `aria-multiselectable` and `aria-activedescendant`, named
  "Available columns" and "Selected columns". See
  [Editing columns](#editing-columns) for keys.

## Caveats

- **Changing `query` keeps the current page.** The new result can start past its
  end, which renders an empty page with the pager still available. To reset, pass
  `key={query}`.
- **The UI can't remove a failing filter.** The error state hides the
  filter row, and NowList keeps the filter. To recover, remount the list with a
  new `key`.
- **A filter value that contains `^GROUPBY` can fail the request.** NowList
  escapes each `^` in a filter value, but the instance still reads `^GROUPBY`.
  With an unknown field after it, the list shows its error state. Every other
  value, including `^OR` and `^NQ`, matches as literal text.
- **Data mode with inferred columns loses its filter inputs at zero rows.**
  NowList infers the columns from the first filtered row. A filter that matches
  nothing removes them. Only "Clear all filters" remains. Pass `columns` to keep the
  filter row.
- **Many tab stops.** Each clickable row and each filterable cell with a value
  adds a tab stop. Set `filterable: false` on columns that don't need quick
  filters, or pass `hideFilter`.
