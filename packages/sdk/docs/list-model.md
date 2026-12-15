# List Model

Source: `src/list/view.ts`

The pure view model behind a record list: grouping, paging, sort cycling,
column merging and persistence, cell text, filter counts and the status
line. No DOM and no network calls; the data comes from the
[List API](./list-api.md).

## Functions

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/list-model.functions.generated.md) -->
<!-- The below content is automatically added from ./generated/list-model.functions.generated.md -->
### `groupRecords`

Bucket records by a field's value, preserving first-seen order so groups follow the active sort. Rows sharing a value are collected into one group even when they aren't adjacent.

```ts
function groupRecords(records: readonly ListRecord[], field: string): RecordGroup[];
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `records` | `readonly ListRecord[]` | Yes | - |  |
| `field` | `string` | Yes | - |  |


### `pageItems`

Page-number items with ellipsis gaps: every page when there are 7 or fewer, otherwise the first, the last, the current page and its neighbours, with `"gap"` markers between. Indices are 0-based.

```ts
function pageItems(current: number, totalPages: number): Array<number \| 'gap'>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `current` | `number` | Yes | - |  |
| `totalPages` | `number` | Yes | - |  |


### `listStatusText`

The screen-reader status line for a list: `"Loading…"`, `"0 records"`, `"12 records"` or `"12 of 340 records"`.

```ts
function listStatusText(records: readonly ListRecord[] \| null, total: number \| undefined): string;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `records` | `readonly ListRecord[] \| null` | Yes | - |  |
| `total` | `number \| undefined` | Yes | - |  |


### `activeFilterCount`

Count the applied filters in a filter map.

```ts
function activeFilterCount(filters: ListFilters \| undefined): number;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `filters` | `ListFilters \| undefined` | Yes | - |  |


### `setListFilter`

A copy of `filters` with `field`'s filter set — or removed, for `null`.

```ts
function setListFilter(filters: ListFilters, field: string, filter: ListFilter \| null): ListFilters;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `filters` | `ListFilters` | Yes | - |  |
| `field` | `string` | Yes | - |  |
| `filter` | `ListFilter \| null` | Yes | - |  |


### `nextSort`

The sort after the user picks `field`: the same field flips direction, a different one starts ascending. Pass the sort the toggle is relative to — the explicit one, or (to toggle off the platform's default order) the effective one.

```ts
function nextSort(current: ListSort \| null \| undefined, field: string): ListSort;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `current` | `ListSort \| null \| undefined` | Yes | - |  |
| `field` | `string` | Yes | - |  |


### `inferColumnFields`

The fields of the first record, minus `sys_id` — the columns to show when none were declared.

```ts
function inferColumnFields(records: readonly ListRecord[]): string[];
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `records` | `readonly ListRecord[]` | Yes | - |  |


### `cellText`

A cell's text: the display value (falling back to the raw value), or the raw value when `raw` is set. Empty when the record lacks the field.

```ts
function cellText(record: ListRecord, field: string, raw?: boolean): string;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `record` | `ListRecord` | Yes | - |  |
| `field` | `string` | Yes | - |  |
| `raw` | `boolean` | No | `false` |  |


### `columnLabelText`

A string label for a column, for accessible names: its `label` when that is a non-empty string, else its field.

```ts
function columnLabelText(col: { field: string; label?: unknown }): string;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `col` | `{ field: string; label?: unknown }` | Yes | - |  |


### `mergeListColumns`

Resolve the columns a list renders from what the consumer declared, what the user personalized, and the layout the platform returned. - `personalized` (a saved field selection) picks which columns render and in what order, keeping a declared column's definition when there is one. - Otherwise `declared` columns render in their own order. - Each is filled from the layout: `label`, `sortable` and `groupable` when the column leaves them unset, and the layout's `internalType`/`isChoice`. - With neither, the layout's own columns render. `undefined` when there is nothing to render from.

```ts
function mergeListColumns(declared: readonly T[] \| undefined, layout: readonly ListColumn[], personalized?: readonly string[] \| null): T[] \| undefined;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `declared` | `readonly T[] \| undefined` | Yes | - |  |
| `layout` | `readonly ListColumn[]` | Yes | - |  |
| `personalized` | `readonly string[] \| null` | No | - |  |


### `persistableColumnFields`

The fields of a column selection the platform can persist: those in `realFields` (the table's actual fields), dropping render-only columns such as an "actions" column. All of them when `realFields` is unknown.

```ts
function persistableColumnFields(fields: readonly string[], realFields: ReadonlySet<string> \| null): string[];
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fields` | `readonly string[]` | Yes | - |  |
| `realFields` | `ReadonlySet<string> \| null` | Yes | - |  |


### `learnGroupWindow`

Learn the platform's groups-per-page window. Grouped results page by a fixed server-side window independent of the request `limit` (which caps rows within each group), and it isn't reported directly — so it's read off the first page that has more groups to come. Returns the known window, the newly learned one, or `null` while still unknown.

```ts
function learnGroupWindow(known: number \| null, groupsOnPage: number \| undefined, groupCount: number \| undefined): number \| null;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `known` | `number \| null` | Yes | - |  |
| `groupsOnPage` | `number \| undefined` | Yes | - |  |
| `groupCount` | `number \| undefined` | Yes | - |  |


### `listPageStats`

What a pager shows and steps by. Ungrouped it counts records and steps by `pageSize`. Grouped it counts groups and steps by the server's group window (falling back to this page's group count before the window is learned — on the first page, that is the window).

```ts
function listPageStats(input: ListPageInput): { pageStep: number; count: number; total: number \| undefined };
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `input` | `ListPageInput` | Yes | - |  |


### `reorderVisible`

Move every `field in moving` up (or down) past its nearest neighbor still visible in `visibleFields` (the fields a search hasn't hidden, in their current relative order) — in one pass, so a contiguous moving block travels together. Each swap physically relocates the moving field to sit next to that neighbor in `fullOrder`, not just logically past it, so any hidden fields in between shift out of the way instead of staying wedged between the two. Returns the new full order.

```ts
function reorderVisible(fullOrder: readonly string[], visibleFields: readonly string[], moving: ReadonlySet<string>, direction: 'up' \| 'down'): string[];
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fullOrder` | `readonly string[]` | Yes | - |  |
| `visibleFields` | `readonly string[]` | Yes | - |  |
| `moving` | `ReadonlySet<string>` | Yes | - |  |
| `direction` | `'up' \| 'down'` | Yes | - |  |


### `filterChoiceOptions`

The options a choice-backed column filter can offer: every real value, without the platform's blank "-- None --" placeholder (the unary `is empty` / `is not empty` operators already cover blank). `null` when nothing is left — the column then filters as plain text instead.

```ts
function filterChoiceOptions(options: readonly ChoiceDataOption[] \| undefined): ChoiceDataOption[] \| null;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `readonly ChoiceDataOption[] \| undefined` | Yes | - |  |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/list-model.types.generated.md) -->
<!-- The below content is automatically added from ./generated/list-model.types.generated.md -->
### `ListSort`

A sort: one field, one direction.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `field` | `string` | Yes | - |  |
| `dir` | `'asc' \| 'desc'` | Yes | - |  |

### `RecordGroup`

A run of records sharing the same grouped-field value.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `key` | `string` | Yes | - | The raw field value — a stable key, even when the label is empty. |
| `label` | `string` | Yes | - | The field's display value, or `EMPTY_GROUP_LABEL` when blank. |
| `count` | `number` | No | - | Total in the group, when known (server-side grouping). |
| `records` | `ListRecord[]` | Yes | - |  |

### `ListColumnMeta`

The column metadata `mergeListColumns` fills in from the layout.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `unknown` | No | - |  |
| `sortable` | `boolean` | No | - |  |
| `groupable` | `boolean` | No | - |  |
| `internalType` | `string` | No | - |  |
| `isChoice` | `boolean` | No | - |  |

### `ListPageInput`

Inputs for `listPageStats`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `pageSize` | `number` | Yes | - | Records per page (rows per group, while grouped). |
| `recordCount` | `number` | Yes | - | Records on this page. |
| `total` | `number` | No | - | Total matching records, when known. |
| `grouped` | `{ groupsOnPage: number \| undefined; groupCount: number \| undefined; groupWindow: number \| null }` | No | - | Set while grouped: the groups on this page, their total, the window. |
<!-- MARKDOWN-AUTO-DOCS:END -->
