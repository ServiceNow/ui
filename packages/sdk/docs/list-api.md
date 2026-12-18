# List API

Source: `src/glide/api.ts` (list/choice functions), `src/glide/list.ts`,
`src/glide/filters.ts`

Everything for reading a record list: paging, sorting, grouping, per-column
filtering, choice options for filter dropdowns, and the table's available
columns.

```ts
const { records, total, columns } = await loadGlideList({ table: 'incident', fields: ['number', 'short_description', 'priority', 'state'],
    query: 'active=true',
    orderBy: 'number',
    limit: 50 })
// records[0].sysId            — stable row key
// records[0].fields.number    — { value, displayValue }
// columns[0]                  — { name, label, internalType, … }
```

`ListFilters` (built from `ListFilterOperator`/`getListFilterOperator`) is
what `loadGlideList`'s own `filters` option accepts for server-side
filtering; `recordMatchesFilters` is the client-side equivalent for rows
already held in memory. Off-platform, target a different instance the same
way as [Form API](./form-api.md) — via `RequestOptions.instance` or
`<NowInstanceProvider>` — see [Glide Config](./config.md).

## Functions

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/list-api.functions.generated.md) -->
<!-- The below content is automatically added from ./generated/list-api.functions.generated.md -->
### `fetchAvailableColumns`

Fetch every field available on a table, independent of what the current list layout displays. POSTs the `snListSelector` operation to `/api/now/graphql`. `table` is sent as `referenceFieldTableName`, with `tableName` left blank — see `SN_FIELD_NAME_LIST_QUERY`.

```ts
function fetchAvailableColumns(options: FetchAvailableColumnsOptions): Promise<AvailableColumn[]>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `FetchAvailableColumnsOptions` | Yes | - |  |


### `saveListColumns`

Persist a table's selected column set as the current user's personalized list layout. PATCHes `/api/now/ui/personalize_columns/{table}` with the field list as `sysparm_fields` (comma-joined, order preserved). A later `getListLayout` fetch with no explicit `columns` override picks up this preference as its default.

```ts
function saveListColumns(options: SaveListColumnsOptions): Promise<void>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `SaveListColumnsOptions` | Yes | - |  |


### `fetchChoiceData`

Fetch the choice list for a field, filtered by the controlling field's value carried in `serializedChanges`. Used to refresh a dependent choice field's options when its controlling field changes (e.g. `subcategory` after `category` is picked). Returns the choices as `ChoiceDataOption`.

```ts
function fetchChoiceData(options: FetchChoiceDataOptions): Promise<ChoiceDataOption[]>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `FetchChoiceDataOptions` | Yes | - |  |


### `fetchTableChoiceOptions`

Fetch a field's choice list straight from `sys_choice`, scoped to the exact table (`name=<table>`) rather than whatever table originally declared the field. A subtable can define its own choice set for an inherited field — `state` is the standard example: `incident`, `problem`, and `change_request` each have a distinct workflow, so each defines its own `sys_choice` rows for `state` (e.g. incident's `7` is "Closed"; the base `task`'s `7` is "Closed Skipped"). `choiceDataRetriever` (`fetchChoiceData`) resolves against the field's *declaring* table and misses this override, so a choice-backed filter built from it can show labels that don't match what the list actually displays. `sys_choice` holds a row for each translation. This returns the user's translation of each choice, or the `en` one when there is none. Returns `[]` when the table has no override of its own (the common case, e.g. `incident.priority` — only `task` defines it) — callers should fall back to `fetchChoiceData` in that case; see `fetchListFilterChoiceOptions`.

```ts
function fetchTableChoiceOptions(options: ChoiceListOptions): Promise<ChoiceDataOption[]>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `ChoiceListOptions` | Yes | - |  |


### `fetchListFilterChoiceOptions`

Choice options for a list column filter: prefers the table's own `sys_choice` override (`fetchTableChoiceOptions`) and falls back to the field's declaring-table list (`fetchChoiceData`) when the table has no override. Together these resolve the same choice list the platform actually displays, whichever table defines it.

```ts
function fetchListFilterChoiceOptions(options: ChoiceListOptions): Promise<ChoiceDataOption[]>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `ChoiceListOptions` | Yes | - |  |


### `getListFilterOperator`

Look up an operator's definition (label / query token / unary).

```ts
function getListFilterOperator(value: ListFilterOperator): ListFilterOperatorDef \| undefined;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `ListFilterOperator` | Yes | - |  |


### `getListFilterOperatorsForType`

The operators a column's filter menu offers, by its `internalType` (as the list layout reports it), in the platform's order. Each type offers the operators from `LIST_FILTER_TYPE_OPERATORS` that `LIST_FILTER_OPERATORS` supports. A type it doesn't list (such as `password`), or one with no operator supported yet (such as `journal`), gets `is` and `is not`, as on the platform. A column with no `internalType` gets every operator that isn't hidden or a date operator.

```ts
function getListFilterOperatorsForType(internalType?: 'string' \| 'boolean' \| 'integer' \| 'choice' \| 'conditions' \| 'currency' \| 'datetime' \| 'decimal' \| 'email' \| 'glide_date' \| 'glide_date_time' \| 'glide_duration' \| 'glide_list' \| 'html' \| 'journal' \| 'journal_input' \| 'longint' \| 'ph_number' \| 'price' \| 'reference' \| 'script' \| 'script_plain' \| 'table_name' \| 'url' \| 'xml' \| 'date' \| 'auto_increment' \| 'calendar' \| 'due_date' \| 'calendar_date_time' \| 'referencechoice' \| 'composite_field' \| 'composite_name' \| 'condition_string' \| 'css' \| 'currency2' \| 'email_script' \| 'field_name' \| 'geo_point' \| 'glide_encrypted' \| 'GUID' \| 'html_script' \| 'html_template' \| 'ip_addr' \| 'integer_choice' \| 'long' \| 'multi_two_lines' \| 'percent_complete' \| 'phone_number_e164' \| 'referencevariable' \| 'record_hierarchy_path' \| 'replication_payload' \| 'script_server' \| 'string_choice' \| 'string_clob' \| 'string_full_utf8' \| 'string_numeric' \| 'sys_class_name' \| 'sysevent_name' \| 'timer' \| 'translated_field' \| 'translated_html' \| 'translated_text' \| 'translated_basic' \| 'uuid' \| 'workflow' \| 'domain_path' \| 'tree_code' \| 'tree_path' \| 'source_id' \| 'source_name' \| 'source_table' \| 'sc_attachment' \| 'related_tags' \| string & object): ListFilterOperatorDef[];
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `internalType` | `'string' \| 'boolean' \| 'integer' \| 'choice' \| 'conditions' \| 'currency' \| 'datetime' \| 'decimal' \| 'email' \| 'glide_date' \| 'glide_date_time' \| 'glide_duration' \| 'glide_list' \| 'html' \| 'journal' \| 'journal_input' \| 'longint' \| 'ph_number' \| 'price' \| 'reference' \| 'script' \| 'script_plain' \| 'table_name' \| 'url' \| 'xml' \| 'date' \| 'auto_increment' \| 'calendar' \| 'due_date' \| 'calendar_date_time' \| 'referencechoice' \| 'composite_field' \| 'composite_name' \| 'condition_string' \| 'css' \| 'currency2' \| 'email_script' \| 'field_name' \| 'geo_point' \| 'glide_encrypted' \| 'GUID' \| 'html_script' \| 'html_template' \| 'ip_addr' \| 'integer_choice' \| 'long' \| 'multi_two_lines' \| 'percent_complete' \| 'phone_number_e164' \| 'referencevariable' \| 'record_hierarchy_path' \| 'replication_payload' \| 'script_server' \| 'string_choice' \| 'string_clob' \| 'string_full_utf8' \| 'string_numeric' \| 'sys_class_name' \| 'sysevent_name' \| 'timer' \| 'translated_field' \| 'translated_html' \| 'translated_text' \| 'translated_basic' \| 'uuid' \| 'workflow' \| 'domain_path' \| 'tree_code' \| 'tree_path' \| 'source_id' \| 'source_name' \| 'source_table' \| 'sc_attachment' \| 'related_tags' \| string & object` | No | - |  |


### `getDefaultListFilterOperatorForType`

The operator a column's filter starts on, by its `internalType`: `DEFAULT_LIST_FILTER_OPERATOR` when the type's menu offers it, else the menu's first operator (`is` for a boolean or number, `on` for a date, `is empty` for an attachment).

```ts
function getDefaultListFilterOperatorForType(internalType?: 'string' \| 'boolean' \| 'integer' \| 'choice' \| 'conditions' \| 'currency' \| 'datetime' \| 'decimal' \| 'email' \| 'glide_date' \| 'glide_date_time' \| 'glide_duration' \| 'glide_list' \| 'html' \| 'journal' \| 'journal_input' \| 'longint' \| 'ph_number' \| 'price' \| 'reference' \| 'script' \| 'script_plain' \| 'table_name' \| 'url' \| 'xml' \| 'date' \| 'auto_increment' \| 'calendar' \| 'due_date' \| 'calendar_date_time' \| 'referencechoice' \| 'composite_field' \| 'composite_name' \| 'condition_string' \| 'css' \| 'currency2' \| 'email_script' \| 'field_name' \| 'geo_point' \| 'glide_encrypted' \| 'GUID' \| 'html_script' \| 'html_template' \| 'ip_addr' \| 'integer_choice' \| 'long' \| 'multi_two_lines' \| 'percent_complete' \| 'phone_number_e164' \| 'referencevariable' \| 'record_hierarchy_path' \| 'replication_payload' \| 'script_server' \| 'string_choice' \| 'string_clob' \| 'string_full_utf8' \| 'string_numeric' \| 'sys_class_name' \| 'sysevent_name' \| 'timer' \| 'translated_field' \| 'translated_html' \| 'translated_text' \| 'translated_basic' \| 'uuid' \| 'workflow' \| 'domain_path' \| 'tree_code' \| 'tree_path' \| 'source_id' \| 'source_name' \| 'source_table' \| 'sc_attachment' \| 'related_tags' \| string & object): ListFilterOperator;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `internalType` | `'string' \| 'boolean' \| 'integer' \| 'choice' \| 'conditions' \| 'currency' \| 'datetime' \| 'decimal' \| 'email' \| 'glide_date' \| 'glide_date_time' \| 'glide_duration' \| 'glide_list' \| 'html' \| 'journal' \| 'journal_input' \| 'longint' \| 'ph_number' \| 'price' \| 'reference' \| 'script' \| 'script_plain' \| 'table_name' \| 'url' \| 'xml' \| 'date' \| 'auto_increment' \| 'calendar' \| 'due_date' \| 'calendar_date_time' \| 'referencechoice' \| 'composite_field' \| 'composite_name' \| 'condition_string' \| 'css' \| 'currency2' \| 'email_script' \| 'field_name' \| 'geo_point' \| 'glide_encrypted' \| 'GUID' \| 'html_script' \| 'html_template' \| 'ip_addr' \| 'integer_choice' \| 'long' \| 'multi_two_lines' \| 'percent_complete' \| 'phone_number_e164' \| 'referencevariable' \| 'record_hierarchy_path' \| 'replication_payload' \| 'script_server' \| 'string_choice' \| 'string_clob' \| 'string_full_utf8' \| 'string_numeric' \| 'sys_class_name' \| 'sysevent_name' \| 'timer' \| 'translated_field' \| 'translated_html' \| 'translated_text' \| 'translated_basic' \| 'uuid' \| 'workflow' \| 'domain_path' \| 'tree_code' \| 'tree_path' \| 'source_id' \| 'source_name' \| 'source_table' \| 'sc_attachment' \| 'related_tags' \| string & object` | No | - |  |


### `isListFilterActive`

A filter counts as "applied" when it can actually narrow the results: a unary operator (`is empty` / `is not empty`) always does; a value operator does only once its value is non-blank, and a date operator only once it has a whole `YYYY-MM-DD` date (both dates for `between`). Only applied filters build query clauses or take part in matching.

```ts
function isListFilterActive(filter: ListFilter \| undefined): filter is ListFilter;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `filter` | `ListFilter \| undefined` | Yes | - |  |


### `recordMatchesFilters`

Client-side counterpart of `buildFilterQuery`: a row passes when it satisfies every applied filter. Text operators match against both the raw value and the display value (case-insensitive); the `empty` operators test the raw stored value. Date operators compare the date the raw value starts with (`YYYY-MM-DD`), as stored, with no time zone conversion; a value without one doesn't match.

```ts
function recordMatchesFilters(record: ListRecord, filters: ListFilters): boolean;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `record` | `ListRecord` | Yes | - |  |
| `filters` | `ListFilters` | Yes | - |  |


### `loadGlideList`

Fetch a page of records for `options.table`. Thin wrapper over `fetchRecordList` — see `LoadGlideListOptions` for the accepted filters, sort, paging, and grouping options.

```ts
function loadGlideList(options: FetchRecordListOptions): Promise<RecordListResult>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `FetchRecordListOptions` | Yes | - |  |
<!-- The below content is automatically added from ./generated/list-api.functions.generated.md -->
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/list-api.types.generated.md) -->
<!-- The below content is automatically added from ./generated/list-api.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `ListFilterOperator` | `'is' \| 'isnot' \| 'startswith' \| 'endswith' \| 'contains' \| 'notcontains' \| 'isempty' \| 'isnotempty' \| 'in' \| 'on' \| 'noton' \| 'before' \| 'after' \| 'between'` | A column-filter operator. Mirrors the operators offered in a list's header filter row (`is`, `contains`, `is empty`, …). The two `empty` operators are unary — they need no value. |
| `ListFilters` | `Record<string, ListFilter>` | Active filters keyed by field name. |
| `ListFilterFieldType` | `keyof typeof LIST_FILTER_TYPE_OPERATORS` | A field type listed in `LIST_FILTER_TYPE_OPERATORS`. |
| `LoadGlideListOptions` | `FetchRecordListOptions` |  |
| `LoadGlideListResult` | `RecordListResult` |  |

### `FetchRecordListOptions`

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Table to read (e.g. `incident`). |
| `fields` | `string[]` | No | - | Columns to fetch, in order. Becomes the `columns` arg (comma-joined). Omit to let the platform return the default list layout. |
| `query` | `string` | No | - | Encoded query (the `sysparm_query` string, e.g. `active=true`). |
| `fixedQuery` | `string` | No | - | Encoded fixed query the user can't remove. |
| `limit` | `number` | No | - | Max rows to return. Defaults to 50. |
| `offset` | `number` | No | - | Row offset for paging. Defaults to 0. |
| `view` | `string` | No | - | List view whose column set + ACLs apply. |
| `queryCategory` | `string` | No | - | List context category. Defaults to `list`. |
| `orderBy` | `string` | No | - | Sort field for a server-side `ORDERBY` clause. It replaces any `ORDERBY` in `query`, as a header click does in the platform list. When omitted, an `ORDERBY` in `query` stays. |
| `orderDir` | `'asc' \| 'desc'` | No | - | Sort direction for `orderBy`. Defaults to `asc`. |
| `groupBy` | `string` | No | - | Group field for a server-side `GROUPBY{field}` clause. The server buckets every matching row by this field and returns one group per distinct value with its true total count (across all pages) plus a page of the group's records. Surfaced as `groups`. `fetchRecordList` always drops a `GROUPBY` in `query`, because only `groupBy` selects the grouped response. To group by a field, pass it as `groupBy`. |
| `filters` | `ListFilters` | No | - | Per-column filters, keyed by field. Encoded via `buildFilterQuery` and composed into the query (before any `GROUPBY`/`ORDERBY`), so filtering runs server-side alongside sort and grouping. Blank-value filters are ignored. |

### `RecordListResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `records` | `ListRecord[]` | Yes | - |  |
| `total` | `number` | No | - | Total matching rows, when the platform returns a count. |
| `columns` | `ListColumn[]` | Yes | - | Column metadata from the resolved list layout. |
| `tableLabel` | `string` | Yes | - | The table's label (e.g. "Incident"). |
| `appliedSort` | `{ field: string; dir: 'asc' \| 'desc' }` | No | - | The sort the platform actually applied. When no `orderBy` was requested, this is the table's configured default order — use it to reflect the initial sort in the UI. |
| `groups` | `ListGroup[]` | No | - | Present only when `groupBy` was requested: one bucket per distinct value, each with its server-side total count. `records` is the same rows flattened in group order, so non-grouping consumers keep working unchanged. |
| `groupCount` | `number` | No | - | Total number of groups across all pages (when grouped). The platform pages the groups by a fixed server-side window stepped via `offset` (the request `limit` caps rows *within* each group, not the group count), so this is the pager's total — `groups.length` is only the current page. |

### `AvailableColumn`

One field a table's list layout could show, independent of what's currently displayed.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `field` | `string` | Yes | - | Field name — dot-walked for a related-table field (e.g. `model.display_name`). |
| `label` | `string` | Yes | - | Display label. |
| `isReference` | `boolean` | Yes | - | Whether the field itself is a reference. |
| `referenceTable` | `string` | No | - | Target table when `isReference`. |

### `FetchAvailableColumnsOptions`

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Table to list fields for (e.g. `incident`). |
| `allowExtendedFields` | `boolean` | No | `true` | Include extended fields from related tables (e.g. `ref_alm_license.rights`). |

### `SaveListColumnsOptions`

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Table whose column preference is being saved. |
| `fields` | `string[]` | Yes | - | Field names to persist as the displayed columns, in order. |
| `view` | `string` | No | - | List view the preference applies to. |

### `FetchChoiceDataOptions`

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Table the field belongs to (e.g. `incident`). |
| `field` | `string` | Yes | - | The choice field's name (e.g. `subcategory`). |
| `sysId` | `string` | No | - | Record sys_id, for dependency context. |
| `serializedChanges` | `string` | No | - | Serialized field changes (a JSON object of field name → value) so the server filters the choice list by the controlling field's current value — e.g. `{"category":"software"}`. Omit for a field with no dependency. |

### `ChoiceListOptions`

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Table the choice list is scoped to (e.g. `incident`). |
| `field` | `string` | Yes | - | The choice field's name (e.g. `state`). |

### `ListFilter`

One column's active filter: an operator and (for non-unary operators) a value. For `in`, `value` is a comma-joined list of raw values (e.g. the choice codes picked from a column's multi-select filter, `"1,2"`). For a date operator it's a `YYYY-MM-DD` date, and for `between` two of them joined by a comma (`"2026-12-01,2026-12-16"`).

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `operator` | `ListFilterOperator` | Yes | - |  |
| `value` | `string` | Yes | - |  |
| `displayValue` | `string` | No | - | The name to show for a reference's sys_id `value`. The server query ignores it. |
| `queryField` | `string` | No | - | The field the server-side clause tests instead of the key (such as `assignment_group.name`). |

### `ListFilterOperatorDef`

Catalogue entry describing one operator.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `ListFilterOperator` | Yes | - |  |
| `label` | `string` | Yes | - | Human label for the operator (menu text). |
| `query` | `string` | Yes | - | Encoded-query token placed after the field name (server-side). |
| `unary` | `boolean` | No | - | No value input — the operator stands alone (e.g. `is empty`). |
| `hidden` | `boolean` | No | - | Not offered in the operator menu — set programmatically instead. `in` is driven by a column's choice multi-select (see `NowList`'s `ColumnFilter`) rather than picked from the operator dropdown, since it needs a value *list*, not the single text value the menu's other operators collect. |
| `date` | `boolean` | No | - | Takes a `YYYY-MM-DD` date (two for `between`) and is offered only for date columns. |

### `ListFieldValue`

One field's value in a list row: the raw stored `value`, the human-readable `displayValue`, and `link` set (truthy) for reference fields so the list can style them.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | - |  |
| `displayValue` | `string` | Yes | - |  |
| `link` | `string` | No | - | Set for reference cells (the referenced record's sys_id). |

### `ListRecord`

A normalized list row: the record's `sysId` plus a map of field name → `ListFieldValue`. Produced by `fetchRecordList`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `sysId` | `string` | Yes | - |  |
| `fields` | `Record<string, ListFieldValue>` | Yes | - |  |
| `className` | `string` | No | - | Record's table (GraphQL `className`). |
| `displayValue` | `string` | No | - | Record's display value (its display field). |

### `ListColumn`

Normalized column metadata from the list layout (`allColumns`).

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - | Field name (key into `fields`). |
| `label` | `string` | Yes | - | Human label. |
| `internalType` | `string` | Yes | - | Glide internal type (`string`, `integer`, `reference`, `glide_date_time`, …). |
| `referenceTable` | `string` | No | - | Target table when this column is a reference, else undefined. |
| `referenceDisplayField` | `string` | No | - | Display field of the target table (such as `name`) when this column is a reference, else undefined. |
| `sortable` | `boolean` | Yes | - | Whether the platform allows sorting on this column. |
| `groupable` | `boolean` | No | - | Whether the platform allows grouping by this column. |
| `isChoice` | `boolean` | No | - | Whether the platform resolves this column against a `sys_choice` list. |

### `ChoiceDataOption`

One choice option: the stored `value` and its human-readable `label`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | - |  |
| `label` | `string` | Yes | - |  |

### `ListGroup`

A normalized group bucket. Produced by `fetchRecordList` when a `groupBy` is requested.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | - | Raw value of the grouped field (stable key). |
| `label` | `string` | Yes | - | Display label for the group (the field's display value). |
| `field` | `string` | Yes | - | The grouped field name. |
| `count` | `number` | No | - | Server-side total for this group, across all matching rows. |
| `query` | `string` | No | - | Encoded query that filters to this group. |
| `records` | `ListRecord[]` | Yes | - | The records returned for this group (a server page of the bucket). |
<!-- The below content is automatically added from ./generated/list-api.types.generated.md -->
<!-- MARKDOWN-AUTO-DOCS:END -->
