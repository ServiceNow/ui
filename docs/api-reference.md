# ServiceNow UI Components — API Reference

## Part I — `@servicenow/core-components`

`@servicenow/core-components` — adapter-neutral primitives.

Most consumers want `@servicenow/react-components` (the React adapter).
This package exists for:
  - authors of new adapters (Vue / Angular / Solid / vanilla)
  - integrations that need the schema walkers or tester helpers without
    pulling React in

### Summary

_Summarized list — primary exports only (functions, classes); supporting
types and parameters are in the full reference below._

**GraphQL API calls**

- `setHttpClient` — Override the HTTP client used for every instance call.
- `fetchFormData` — One round-trip to fetch schema + record + layout, plus the data-lookup field map (sibling `GlideDataLookupQuery_Query.dataLookup`).
- `fetchFormLayout` — Fetch just the form layout (schema + record + metadata).
- `serializeFormFields` — Serialize the form's current values into the field array the data-lookup endpoint expects — `[{ name, value, displayValue }]`.
- `runDataLookup` — Evaluate a single data-lookup definition against the current form state and return the fields it recomputed (e.g. `priority` from `impact` + `urgency`).
- `updateRecord` — Update a record.
- `insertRecord` — Insert a new record.
- `deleteRecord` — Delete a record.
- `isJournalInternalType` — Dictionary types whose value is stored outside the record's own column.
- `canonicalDateTime` — Reduce a date/time to the platform's format so the shapes compare equal.
- `saveRecord` — Save one record and report what the server actually kept.
- `fetchFormActions` — Fetch the UI actions available for a record — the same condition- and ACL-filtered set the platform form renders (Save, Resolve, Delete, …).
- `executeFormAction` — Execute a server-side UI action against the current form state.
- `fetchRecordList` — Fetch a page of records via the `GlideListLayout_Query.getListLayout` GraphQL backend (the same one the platform Workspace list uses).
- `fetchReferenceData` — Run the reference field lookup.
- `fetchChoiceData` — Fetch the choice list for a field, filtered by the controlling field's value carried in `serializedChanges`.
- `fetchTableChoiceOptions` — Fetch a field's choice list straight from `sys_choice`, scoped to the exact table (`name=<table>`) rather than whatever table originally declared the field.
- `fetchListFilterChoiceOptions` — Choice options for a list column filter: prefers the table's own `sys_choice` override (`fetchTableChoiceOptions`) and falls back to the field's declaring-table list (`fetchChoiceData`) when the table has no override.
- `fetchTableChoiceOptionsBatch` — Batched form of `fetchTableChoiceOptions`: one `sys_choice` REST call for every field at once (`elementIN<f1>,<f2>,...`) instead of one call per field.
- `fetchChoiceDataBatch` — Batched form of `fetchChoiceData`: aliases one `choiceDataRetriever` selection per field into a single GraphQL POST instead of one round-trip per field.
- `fetchListFilterChoiceOptionsBatch` — Batched form of `fetchListFilterChoiceOptions`: resolves choice options for every given field in two round-trips total — one `sys_choice` REST call and one GraphQL fallback call, each covering every field at once — instead of up to two round-trips *per field*.

**Value coercion**

- `recordValuesToData` — Build the form's initial `data` object — one entry per record value, coerced to the right JS type via the matching element's dictionary.
- `recordValuesToDisplayValues` — Per-field display values, keyed by element name.

**Write errors**

- `toGlideWriteError` — Turn anything thrown by a write call into a `GlideWriteError`.
- `GlideWriteFailure` — An `Error` carrying a normalized `GlideWriteError`, so the write helpers can keep throwing `Error` subclasses (callers, React error boundaries and `instanceof Error` checks all keep working) while the structured detail rides along on `.glideError`.
- `throwGlideWriteError` — Normalize and rethrow.

**List filters**

- `LIST_FILTER_OPERATORS` — Operator catalogue, in menu order.
- `getListFilterOperator` — Look up an operator's definition (label / query token / unary).
- `DEFAULT_LIST_FILTER_OPERATOR` — The operator a freshly-opened filter defaults to (matches the platform).
- `isListFilterActive` — A filter counts as "applied" when it can actually narrow the results: a unary operator (`is empty` / `is not empty`) always does; a value operator does only once its value is non-blank.
- `buildFilterQuery` — Encode the applied filters as ServiceNow query clauses joined by `^`, e.g. `short_descriptionLIKEemail^priority=1`.
- `recordMatchesFilters` — Client-side counterpart of `buildFilterQuery`: a row passes when it satisfies every applied filter.

**List loading**

- `loadGlideList`

**Form loading**

- `loadGlideForm` — Fetch the schema + layout + record values for a Glide table (and optionally a record).
- `toFormMessages` — Normalize the messages the server attached to a form load into the same shape client validation produces, so an adapter renders both through one path.

**Session messages**

- `SESSION_MESSAGE_HEADERS` — Ask for the messages a rule pushed with `gs.addInfoMessage`.
- `stripMessageHtml` — Reduce an HTML fragment to its text content, for form-load messages — the scope-conflict ones are real HTML, naming the application as a link.
- `readSessionMessages` — Read the session notifications off a write response, or off the error body of one that failed — same place either way.

**GraphQL queries**

- `NOW_UI_FORM_OPERATION_NAME` — GraphQL operation for fetching form layout + record from a ServiceNow instance.
- `OPTIONAL_DICTIONARY_FIELDS` — Dictionary fields newer than the oldest instance schema we support.
- `buildFormQuery` — Build the form query.
- `NOW_UI_FORM_QUERY` — The default query string, with all optional dictionary fields included.

**Reference fields**

- `REFERENCE_KEYWORD` — Extension keyword the transform writes onto reference-field schemas.
- `DEPENDENT_KEYWORD` — Extension keyword marking a field whose options depend on another field — a dependent choice list or a reference field with a field-driven reference qualifier.
- `getDependentField` — The name of the field this one depends on, or null when it's independent.
- `getReferenceExtension` — Read the raw `x-snc-reference` extension, or null if absent/malformed.
- `getReferenceTarget` — The field's reference target.
- `getReferenceSelection` — The field's current value, pairing the stored sys_id with its display label.
- `getReferenceQueryParams` — Build the query/filter params for a lookup, seeded from the schema's reference extension (its display field + any pre-applied query) and merged with caller `overrides`.
- `lookupReferences` — Look up reference records matching the typed text.
- `serializeReferenceChanges` — Serialize a record's live field values into the `serializedChanges` JSON the `referenceDataRetriever` expects: a flat object of field name → string value.
- `toReferenceOption` — Map a raw reference record to a normalized option.

**Layout transforms**

- `formLayoutToJsonSchema` — Build a JSON Schema from the GraphQL formLayout response.
- `formLayoutToUiSchema` — Build a UI Schema from the GraphQL formLayout response.

**Widget registry**

- `WidgetRegistry`
- `matchType`
- `matchFormat`
- `matchUiWidget`
- `matchKeyword`

**Schema helpers**

- `labelOf`
- `hintOf`
- `placeholderOf`
- `isReadOnly`
- `isDisabled`
- `isEditable` — True when the field accepts user edits — i.e. neither read-only nor disabled.
- `isInvalid` — True when the field has validation errors from the last submit attempt.
- `isDisplayMode` — True when the field should render as plain label/value text instead of an interactive (or read-only) control.
- `displayStringOf` — The human-facing string for a field's current value, for read-only / display rendering.
- `optionsOf` — Resolve a select/radio option list from either `oneOf: [{const, title}]` or `enum + enumNames`.
- `withOptions` — Copy of `schema` with its option list replaced by `options` (as `oneOf`).
- `hasOptions`

**Data-type validators**

- `containsOnlyChars` — True when every character of `value` is in `allowed`.
- `DATA_TYPE_VALIDATORS`

**Validation engine**

- `toFieldContext` — Build a `FieldContext` from a field spec and the current data.
- `dataTypeRule` — Built-in data-type validation, keyed by dictionary internal type (see `DATA_TYPE_VALIDATORS`).
- `customFieldRule` — A consumer's per-field validator (e.g. from `<NowField validate>`).
- `createValidationEngine` — Create an engine seeded with the default rules: mandatory, JSON-Schema constraints, and built-in data-type validators.
- `validateForm` — One-shot convenience: validate a form with a default engine.

**Field validation**

- `hasValue` — Empty string / whitespace / null / [] count as "no value".
- `isEditableField` — A field the user cannot edit shouldn't be validated (they can't fix it).
- `validateFieldValue` — Check a present value against its JSON-Schema constraints (`type` / `format` / `pattern` / length / bounds / `enum`).

**Schema walking**

- `walkSchema` — Flatten a JSON Schema object root into an ordered list of field specs.

### Context

#### `UIOptions`

Subset of a UI Schema element that applies to a single Control.

| Property | Type | Description |
|---|---|---|
| `ui:widget?` | `string` |  |
| `ui:title?` | `string` |  |
| `ui:description?` | `string` |  |
| `ui:placeholder?` | `string` |  |
| `ui:readonly?` | `boolean` |  |
| `ui:disabled?` | `boolean` |  |
| `ui:displaymode?` | `"edit" \| "display"` | Render mode for the field. `"display"` renders the value as plain,
selectable label/value text (no input chrome) — distinct from
`"ui:readonly"`, which keeps the field's control affordance but blocks
edits. Defaults to `"edit"`. |
| `ui:help?` | `string` |  |
| `ui:options?` | `Record<string, unknown>` |  |

_Also accepts an arbitrary index signature: `[key: string]: unknown`._

#### `WidgetContext`

| Property | Type | Description |
|---|---|---|
| `name` | `string` | Field name (the JSON Schema property key). |
| `schema` | `JSONSchema7` | The JSON Schema for this single property. |
| `ui?` | `UIOptions` | Optional UI Schema entry for this property. |
| `value` | `unknown` | Current value of this field (may be undefined). |
| `setValue` | `(value: unknown) => void` | Called by the widget when the user changes the value. |
| `displayValue?` | `string` | For reference fields and other cases where the server returned a
separate "display" string distinct from the raw value. |
| `required?` | `boolean` | True if this field is required at the schema level. |
| `errors?` | `string[]` | Validation errors for this field (from the last submit attempt). Widgets
pass `!!errors?.length` as `invalid` to their control so it reflects the
error state; the form renders the messages beneath. |
| `setOptions?` | `(options: Option[]) => void` | Report this field's current live option list (e.g. after a dependent
choice field re-fetches on its controlling field changing), so
validation checks the live list instead of the schema's load-time one.
Only meaningful for choice-type widgets; omitted elsewhere. |

#### `Tester`

```ts
type Tester = (schema: JSONSchema7, ui?: UIOptions) => number | false;
```

Tester: returns a positive number (the "rank") if this widget can render
the given schema, or a falsy value if it can't. Higher rank wins.

  - rank 1   — generic default (e.g. any string)
  - rank 5   — type-specific default (boolean, integer, etc.)
  - rank 10  — format-specific default (date, email)
  - rank 20  — `'ui:widget'` explicit override (radio, textarea)
  - rank 50  — custom-keyword markers (x-snc-reference)
  - rank 100 — consumer-registered overrides (escape hatch)

### GraphQL API calls

#### `SnHttpClient`

| Property | Type | Description |
|---|---|---|
| `request` | `(url: string, method: "GET" \| "POST" \| "PUT" \| "DELETE" \| "PATCH", options: { headers?: Record<string, unknown>; params?: Record<string, unknown>; data?: unknown }) => Promise<any>` |  |

#### `setHttpClient`

```ts
function setHttpClient(client: SnHttpClient): void;
```

Override the HTTP client used for every instance call. Pass a custom
client (e.g. a `fetch` wrapper that targets a remote instance with
explicit auth headers) to run off-platform; pass `null` to fall back to
the default `sn-http-request` transport.

| Parameter | Type | Description |
|---|---|---|
| `client` | `SnHttpClient` |  |

#### `FormQueryVariables`

| Property | Type | Description |
|---|---|---|
| `table` | `string` |  |
| `sysId?` | `string` |  |
| `view?` | `string` |  |
| `query?` | `string` |  |
| `parentTable?` | `string` |  |
| `parentRecordSysId?` | `string` |  |
| `expandGlideVars?` | `boolean` |  |
| `skipRelatedListEval?` | `boolean` |  |

#### `FetchFormDataResult`

Combined result of one form round-trip: the layout plus data-lookup fields.

| Property | Type | Description |
|---|---|---|
| `layout` | `FormLayout` |  |
| `dataLookupFields` | `DataLookupField[]` | Fields driven by data-lookup definitions (empty when the table has none). |
| `actions` | `FormActionsResult \| None` | Platform UI actions from the `uiActions` backend, fetched in the same
round-trip. `null` when the instance doesn't expose that backend — callers
that need actions there should fall back to `fetchFormActions` (which
also tries the Lit `getFormActions` shape). |

#### `fetchFormData`

```ts
function fetchFormData(variables: FormQueryVariables): Promise<FetchFormDataResult>;
```

One round-trip to fetch schema + record + layout, plus the data-lookup field
map (sibling `GlideDataLookupQuery_Query.dataLookup`). Throws on GraphQL
errors or when `formLayout` is missing from the response.

| Parameter | Type | Description |
|---|---|---|
| `variables` | `FormQueryVariables` |  |

#### `fetchFormLayout`

```ts
function fetchFormLayout(variables: FormQueryVariables): Promise<FormLayout>;
```

Fetch just the form layout (schema + record + metadata). Thin wrapper over
`fetchFormData` for callers that don't need the data-lookup field map.

| Parameter | Type | Description |
|---|---|---|
| `variables` | `FormQueryVariables` |  |

#### `SerializedFormField`

One field of the serialized form, as the data-lookup endpoint expects it.

| Property | Type | Description |
|---|---|---|
| `name` | `string` |  |
| `value` | `string` |  |
| `displayValue` | `string` |  |

#### `serializeFormFields`

```ts
function serializeFormFields(data: Record<string, unknown>, displayValues: Record<string, string>): SerializedFormField[];
```

Serialize the form's current values into the field array the data-lookup
endpoint expects — `[{ name, value, displayValue }]`. `displayValue` falls
back to the stringified value when no resolved label is known.

| Parameter | Type | Description |
|---|---|---|
| `data` | `Record<string, unknown>` |  |
| `displayValues` | `Record<string, string>` |  |

#### `RunDataLookupParams`

| Property | Type | Description |
|---|---|---|
| `definitionSysId` | `string` | The data-lookup definition's sys_id (from `DataLookupField`). |
| `table` | `string` | Table being edited (e.g. `incident`). |
| `sysId?` | `string` | Record sys_id, or omitted/empty for a new record (sent as `-1`). |
| `fields` | `SerializedFormField[]` | The serialized form (see `serializeFormFields`). |
| `encodedRecord?` | `string` | The record's encoded state, from the form layout's `encodedRecord`. |

#### `runDataLookup`

```ts
function runDataLookup(params: RunDataLookupParams): Promise<DataLookupResult[]>;
```

Evaluate a single data-lookup definition against the current form state and
return the fields it recomputed (e.g. `priority` from `impact` + `urgency`).
POSTs to the platform's `/api/now/ui/datalookup/{sysId}` endpoint — the same
call the platform form makes. Returns an empty array when nothing was set.

| Parameter | Type | Description |
|---|---|---|
| `params` | `RunDataLookupParams` |  |

#### `updateRecord`

```ts
function updateRecord(table: string, sysId: string, payload: Record<string, unknown>): Promise<unknown>;
```

Update a record. Still uses the REST GlideRecord endpoint — we'll
migrate to a GraphQL mutation in a later PR when we have a sample.

A rule that aborts the write surfaces as a
`import('./errors').GlideWriteFailure`: `message` is user-safe, and
`glideError.detail` keeps the server's own text.

The resolved body carries the record as the server stored it, *after* before
rules ran, so a recalculated field is reflected without a re-read. It does not
tell you a rule discarded a value you submitted — see `saveRecord`.

The body also carries any message a rule pushed — read it with
`readSessionMessages`, or let `saveRecord` do it.

| Parameter | Type | Description |
|---|---|---|
| `table` | `string` |  |
| `sysId` | `string` |  |
| `payload` | `Record<string, unknown>` |  |

#### `insertRecord`

```ts
function insertRecord(table: string, payload: Record<string, unknown>): Promise<{ record: { ... } & Record<string, unknown>; messages: ValidationFormMessage[] }>;
```

Insert a new record. POSTs to the REST GlideRecord collection endpoint
(no sys_id). A rejected insert throws a
`import('./errors').GlideWriteFailure` (see `updateRecord`).

Returns the created record (`record.sys_id` is the new id) *and* what the
rules that ran said.

| Parameter | Type | Description |
|---|---|---|
| `table` | `string` |  |
| `payload` | `Record<string, unknown>` |  |

#### `deleteRecord`

```ts
function deleteRecord(table: string, sysId: string): Promise<unknown>;
```

Delete a record. Uses the same REST GlideRecord endpoint as
`updateRecord`, with the DELETE verb. Resolves once the server
confirms the delete; a rule that blocks the delete throws a
`import('./errors').GlideWriteFailure`, with the rule's own message on
`glideError.serverMessages`.

| Parameter | Type | Description |
|---|---|---|
| `table` | `string` |  |
| `sysId` | `string` |  |

#### `FieldWriteError`

One field the server did not store as submitted.

Detected by comparing what we sent against what the write echoed back — the
single-record response carries the whole record as stored, *after* before
business rules ran, so a rule that quietly replaced a value shows up as a
difference. That difference is the only signal for it: the write itself
answers `200`.

| Property | Type | Description |
|---|---|---|
| `field` | `string` |  |
| `message` | `string` | Why the value didn't stick, phrased for a user. |
| `value?` | `string` | What the server actually stored. |
| `submitted?` | `string` | What we submitted. |

#### `SaveRecordResult`

| Property | Type | Description |
|---|---|---|
| `sysId?` | `string` | Set when the save inserted a new record. |
| `status` | `"success" \| "partial"` | `partial` = the row was written but at least one value was not kept. |
| `fieldErrors` | `FieldWriteError[]` |  |
| `serverValues` | `Record<string, string>` | What the server stored, for the fields that differ from what we sent. |
| `serverMessages` | `ValidationFormMessage[]` | What the rules that ran said, via `gs.addInfoMessage`. Independent of
`status` — a rule can narrate a save it allowed. |

#### `SaveRecordOptions`

| Property | Type | Description |
|---|---|---|
| `ignoreFields?` | `string[]` | Fields to leave out of the comparison.

Needed for journal fields (`work_notes`, `comments` — dictionary type
`journal_input`): a journal write succeeds but the record's column reads
back empty, because the text lands in `sys_journal_field` rather than the
column. Comparing them would report every journal entry as discarded. Use
`isJournalInternalType` against the field's `x-snc-internal-type` to
build this list; `<NowForm>` does that from its own schema.

Also the escape hatch for any other field the server stores in a different
form than it was sent without the value having changed. Numeric and
date/time reformatting are handled (see `sameValue`); a field that
normalizes some other way — a date submitted in the user's display format,
which can't be read without knowing that format — would still show as
replaced input, and excluding it here is the fix. |
| `baseline?` | `Record<string, unknown>` | The record as it was loaded, before the user touched it.

A form submits every field it holds, not just the edited ones, so without
this the comparison also flags values the server legitimately derives —
`priority` recalculated from `impact` + `urgency`, say. The user never
entered those, so reporting them as discarded input is wrong. Given a
baseline, only fields whose submitted value differs from the loaded one are
compared. For an insert this is the defaults the blank form loaded, which
serve the same purpose. |

#### `isJournalInternalType`

```ts
function isJournalInternalType(internalType: string): boolean;
```

Dictionary types whose value is stored outside the record's own column.

| Parameter | Type | Description |
|---|---|---|
| `internalType` | `string` |  |

#### `canonicalDateTime`

```ts
function canonicalDateTime(text: string): string;
```

Reduce a date/time to the platform's format so the shapes compare equal.
Textual only — deliberately not parsed to an instant, since interpreting
either side in the wrong zone would invent a difference rather than resolve
one. Returns `undefined` for anything that isn't a date/time.

| Parameter | Type | Description |
|---|---|---|
| `text` | `string` |  |

#### `saveRecord`

```ts
function saveRecord(table: string, sysId: string, payload: Record<string, unknown>, options: SaveRecordOptions): Promise<SaveRecordResult>;
```

Save one record and report what the server actually kept.

A rejected write (a rule aborting, an ACL denial) throws — see
`updateRecord`. A write that succeeded but did not keep every submitted
value comes back as `status: 'partial'` with the offending fields, because
that case is indistinguishable from a clean save by status alone and would
otherwise let a caller close over silently discarded edits. That holds for an
insert as much as an update: a before rule fires on both, and the created
record comes back echoed the same way.

Values a rule set that we never submitted are deliberately not reported here:
they aren't errors, and a caller that wants them should re-read the record
(which is what the table-mode form does after every save).

| Parameter | Type | Description |
|---|---|---|
| `table` | `string` |  |
| `sysId` | `string` |  |
| `payload` | `Record<string, unknown>` |  |
| `options` | `SaveRecordOptions` |  |

#### `FormActionStyle`

```ts
type FormActionStyle = "primary" | "destructive" | None;
```

Visual style hint the platform attaches to a UI action.

#### `FormActionRecord`

A single UI action, normalized from the GraphQL response.

| Property | Type | Description |
|---|---|---|
| `id` | `string` | UI Action sys_id — the id to POST when executing a server action. |
| `name` | `string` | Display label. |
| `actionName` | `string` | Action verb (e.g. `sysverb_update_and_stay`, `resolve_incident`). |
| `order` | `number` | Sort order within its bucket. |
| `hint?` | `string` | Tooltip text. |
| `formStyle` | `FormActionStyle` | `"primary"` / `"destructive"` / `null` (default). |

#### `FormActionsResult`

Server-grouped UI actions for a record.

| Property | Type | Description |
|---|---|---|
| `buttons` | `FormActionRecord[]` |  |
| `links` | `FormActionRecord[]` |  |
| `contextMenu` | `FormActionRecord[]` |  |

#### `FormActionsVariables`

| Property | Type | Description |
|---|---|---|
| `table` | `string` | Table to read actions for (e.g. `incident`). |
| `sysId?` | `string` | Record sys_id, or omitted/empty for a new record. |
| `view?` | `string` | Form view whose action set + ACLs apply. |
| `query?` | `string` | Encoded query, for new-record condition evaluation. |
| `encodedRecord?` | `string` | The record's encoded state (from the form layout's `encodedRecord`). |

#### `fetchFormActions`

```ts
function fetchFormActions(variables: FormActionsVariables): Promise<FormActionsResult>;
```

Fetch the UI actions available for a record — the same condition- and
ACL-filtered set the platform form renders (Save, Resolve, Delete, …). Tries
the platform `uiActions` backend first and transparently falls back to the
Lit `getFormActions` shape on instances that expose that one instead.

Returns actions grouped into `buttons` / `links` / `contextMenu`. Throws only
on a transport error or when *both* backends error.

| Parameter | Type | Description |
|---|---|---|
| `variables` | `FormActionsVariables` |  |

#### `ExecuteFormActionResult`

Result of running a server UI action.

| Property | Type | Description |
|---|---|---|
| `operation?` | `"insert" \| "update" \| "delete"` | What the server did with the record. |
| `record?` | `{ sys_id: string; table: string }` |  |
| `redirect?` | `{ type?: string; url?: string; query_params?: Record<string, string>; type_metadata?: { sys_id?: string; table?: string; query?: string } }` | Present when the action asks the client to navigate elsewhere. |

#### `ExecuteFormActionParams`

| Property | Type | Description |
|---|---|---|
| `actionId` | `string` | UI Action sys_id (from `FormActionRecord.id`). |
| `table` | `string` | Table the record belongs to. |
| `sysId?` | `string` | Record sys_id, or omitted/empty for a new record (sent as `-1`). |
| `fields` | `SerializedFormField[]` | The serialized form (see `serializeFormFields`). |
| `encodedRecord?` | `string` | The record's encoded state, from the form layout's `encodedRecord`. |

#### `executeFormAction`

```ts
function executeFormAction(params: ExecuteFormActionParams): Promise<ExecuteFormActionResult>;
```

Execute a server-side UI action against the current form state. POSTs the
serialized record to `/api/now/ui/ui_action/{actionId}` — the same endpoint
the platform form uses — so the action's server script (e.g. Resolve) runs
with the in-progress edits applied. Returns the server's `operation` +
optional redirect; throws when the server reports a failure.

The request body uses the `{ name, value, displayValue }` serialization (same
as the data-lookup endpoint) — confirmed against a live instance.

| Parameter | Type | Description |
|---|---|---|
| `params` | `ExecuteFormActionParams` |  |

#### `RecordListVariables`

| Property | Type | Description |
|---|---|---|
| `table` | `string` | Table to read (e.g. `incident`). |
| `fields?` | `string[]` | Columns to fetch, in order. Becomes the `columns` arg (comma-joined).
Omit to let the platform return the default list layout. |
| `query?` | `string` | Encoded query (the `sysparm_query` string, e.g. `active=true`). |
| `fixedQuery?` | `string` | Encoded fixed query the user can't remove. |
| `limit?` | `number` | Max rows to return. Defaults to 50. |
| `offset?` | `number` | Row offset for paging. Defaults to 0. |
| `view?` | `string` | List view whose column set + ACLs apply. |
| `queryCategory?` | `string` | List context category. Defaults to `list`. |
| `orderBy?` | `string` | Sort field. Appended to the query as an `ORDERBY` clause (server-side
sort), so it composes with any `ORDERBY` already in `query`. |
| `orderDir?` | `"asc" \| "desc"` | Sort direction for `orderBy`. Defaults to `asc`. |
| `groupBy?` | `string` | Group field. Appended to the query as a `GROUPBY{field}` clause. The
server buckets every matching row by this field and returns one group per
distinct value with its true total count (across all pages) plus a page of
the group's records. Surfaced as `RecordListResult.groups`. |
| `filters?` | `ListFilters` | Per-column filters, keyed by field. Encoded via `buildFilterQuery`
and composed into the query (before any `GROUPBY`/`ORDERBY`), so filtering
runs server-side alongside sort and grouping. Blank-value filters are
ignored. |

#### `RecordListResult`

| Property | Type | Description |
|---|---|---|
| `records` | `ListRecord[]` |  |
| `total?` | `number` | Total matching rows, when the platform returns a count. |
| `columns` | `ListColumn[]` | Column metadata from the resolved list layout. |
| `tableLabel` | `string` | The table's label (e.g. "Incident"). |
| `defaultSort?` | `{ field: string; dir: "asc" \| "desc" }` | The sort the platform actually applied. When no `orderBy` was
requested, this is the table's configured default order — use it to
reflect the initial sort in the UI. |
| `groups?` | `ListGroup[]` | Present only when `groupBy` was requested: one bucket per distinct value,
each with its server-side total count. `records` is the same rows flattened
in group order, so non-grouping consumers keep working unchanged. |
| `groupCount?` | `number` | Total number of groups across all pages (when grouped). The platform pages
the groups by a fixed server-side window stepped via `offset` (the request
`limit` caps rows *within* each group, not the group count), so this is the
pager's total — `groups.length` is only the current page. |

#### `fetchRecordList`

```ts
function fetchRecordList(variables: RecordListVariables): Promise<RecordListResult>;
```

Fetch a page of records via the `GlideListLayout_Query.getListLayout`
GraphQL backend (the same one the platform Workspace list uses). Returns
normalized `ListRecord` rows plus the column metadata and total count.

Ordering rides in the `query` arg as a sysparm `ORDERBY` clause (server-side
sort); `count` is the total. Same-origin, `X-UserToken`-authenticated.

| Parameter | Type | Description |
|---|---|---|
| `variables` | `RecordListVariables` |  |

#### `ReferenceDataVariables`

Variables for the reference typeahead. `table` + `field` identify the
reference field on the parent record; the server resolves the target
table and applies the field's reference qualifier itself.

| Property | Type | Description |
|---|---|---|
| `table` | `string` | Parent record's table (e.g. `sc_req_item`). |
| `field` | `string` | Reference field name on that table (e.g. `watch_list`). |
| `chars` | `string` | Typed search text. A leading `*` triggers a "contains" search. |
| `sysId?` | `string` | Parent record sys_id (for ref-qual context). |
| `limit?` | `number` | Max rows to return. Defaults to 25. |
| `offset?` | `number` |  |
| `ignoreRefQual?` | `boolean` | Skip the field's reference qualifier. Defaults to false. |
| `query?` | `string` | Additional encoded query to AND with the ref qualifier. |
| `referenceKey?` | `string` | Display column key (referenceKey). |
| `overrideReferenceTable?` | `string` | Resolve against a different table than the field's declared target. |
| `sortBy?` | `string` |  |
| `orderByDisplayColumn?` | `boolean` |  |
| `serializedChanges?` | `string` | Unsaved field changes on the parent record, serialized. |
| `encodedRecord?` | `string` |  |

#### `fetchReferenceData`

```ts
function fetchReferenceData(variables: ReferenceDataVariables): Promise<ReferenceDataRetriever>;
```

Run the reference field lookup. Returns the raw `referenceDataRetriever`
payload (recent + matched lists). Throws on GraphQL errors or a missing
payload. See `ReferenceDataVariables` for `chars` / `*` semantics.

| Parameter | Type | Description |
|---|---|---|
| `variables` | `ReferenceDataVariables` |  |

#### `ChoiceDataVariables`

| Property | Type | Description |
|---|---|---|
| `table` | `string` | Table the field belongs to (e.g. `incident`). |
| `field` | `string` | The choice field's name (e.g. `subcategory`). |
| `sysId?` | `string` | Record sys_id, for dependency context. |
| `serializedChanges?` | `string` | Serialized field changes (a JSON object of field name → value) so the
server filters the choice list by the controlling field's current value —
e.g. `{"category":"software"}`. Omit for a field with no dependency. |

#### `fetchChoiceData`

```ts
function fetchChoiceData(variables: ChoiceDataVariables): Promise<ChoiceDataOption[]>;
```

Fetch the choice list for a field, filtered by the controlling field's
value carried in `serializedChanges`. Used to refresh a dependent choice
field's options when its controlling field changes (e.g. `subcategory`
after `category` is picked). Returns the choices as `ChoiceDataOption`.

| Parameter | Type | Description |
|---|---|---|
| `variables` | `ChoiceDataVariables` |  |

#### `TableChoiceOptionsVariables`

| Property | Type | Description |
|---|---|---|
| `table` | `string` | Table the choice list is scoped to (e.g. `incident`). |
| `field` | `string` | The choice field's name (e.g. `state`). |

#### `fetchTableChoiceOptions`

```ts
function fetchTableChoiceOptions(variables: TableChoiceOptionsVariables): Promise<ChoiceDataOption[]>;
```

Fetch a field's choice list straight from `sys_choice`, scoped to the exact
table (`name=<table>`) rather than whatever table originally declared the
field. A subtable can define its own choice set for an inherited field —
`state` is the standard example: `incident`, `problem`, and `change_request`
each have a distinct workflow, so each defines its own `sys_choice` rows for
`state` (e.g. incident's `7` is "Closed"; the base `task`'s `7` is "Closed
Skipped"). `choiceDataRetriever` (`fetchChoiceData`) resolves against
the field's *declaring* table and misses this override, so a choice-backed
filter built from it can show labels that don't match what the list
actually displays.

Returns `[]` when the table has no override of its own (the common case,
e.g. `incident.priority` — only `task` defines it) — callers should fall
back to `fetchChoiceData` in that case; see `fetchListFilterChoiceOptions`.

| Parameter | Type | Description |
|---|---|---|
| `variables` | `TableChoiceOptionsVariables` |  |

#### `fetchListFilterChoiceOptions`

```ts
function fetchListFilterChoiceOptions(variables: TableChoiceOptionsVariables): Promise<ChoiceDataOption[]>;
```

Choice options for a list column filter: prefers the table's own
`sys_choice` override (`fetchTableChoiceOptions`) and falls back to
the field's declaring-table list (`fetchChoiceData`) when the table
has no override. Together these resolve the same choice list the platform
actually displays, whichever table defines it.

| Parameter | Type | Description |
|---|---|---|
| `variables` | `TableChoiceOptionsVariables` |  |

#### `TableChoiceOptionsBatchVariables`

| Property | Type | Description |
|---|---|---|
| `table` | `string` | Table the choice lists are scoped to (e.g. `incident`). |
| `fields` | `string[]` | Field names to fetch choices for, e.g. every filterable list column. |

#### `fetchTableChoiceOptionsBatch`

```ts
function fetchTableChoiceOptionsBatch(variables: TableChoiceOptionsBatchVariables): Promise<Record<string, ChoiceDataOption[]>>;
```

Batched form of `fetchTableChoiceOptions`: one `sys_choice` REST call
for every field at once (`elementIN<f1>,<f2>,...`) instead of one call per
field. Returns a map keyed by field name; a field with no table override
maps to `[]`, same as the single-field function.

| Parameter | Type | Description |
|---|---|---|
| `variables` | `TableChoiceOptionsBatchVariables` |  |

#### `ChoiceDataBatchVariables`

| Property | Type | Description |
|---|---|---|
| `table` | `string` | Table the fields belong to (e.g. `incident`). |
| `fields` | `string[]` | Field names to fetch choices for. |
| `sysId?` | `string` | Record sys_id, for dependency context. |
| `serializedChanges?` | `string` | Serialized field changes — see `ChoiceDataVariables.serializedChanges`. |

#### `fetchChoiceDataBatch`

```ts
function fetchChoiceDataBatch(variables: ChoiceDataBatchVariables): Promise<Record<string, ChoiceDataOption[]>>;
```

Batched form of `fetchChoiceData`: aliases one `choiceDataRetriever`
selection per field into a single GraphQL POST instead of one round-trip
per field. Returns a map keyed by field name.

| Parameter | Type | Description |
|---|---|---|
| `variables` | `ChoiceDataBatchVariables` |  |

#### `fetchListFilterChoiceOptionsBatch`

```ts
function fetchListFilterChoiceOptionsBatch(variables: TableChoiceOptionsBatchVariables): Promise<Record<string, ChoiceDataOption[]>>;
```

Batched form of `fetchListFilterChoiceOptions`: resolves choice
options for every given field in two round-trips total — one `sys_choice`
REST call and one GraphQL fallback call, each covering every field at
once — instead of up to two round-trips *per field*. Used by `<NowList>`'s
filter row, which otherwise fires this lookup once per filterable column.

The two calls run concurrently rather than the fallback waiting on the REST
call's result to know which fields need it: since a field can only need one
or the other (never both), firing both for the full field set and merging
— preferring the table's own `sys_choice` override, falling back to the
declaring-table result — halves the wall-clock cost of populating the
filter row's dropdowns, at the cost of computing (and discarding) the
GraphQL fallback for fields that turn out to have their own override. That
waste is bounded by the caller only including real choice-backed fields in
the first place (see `NowList`'s `isChoice`-gated field list), so it stays
small.

| Parameter | Type | Description |
|---|---|---|
| `variables` | `TableChoiceOptionsBatchVariables` |  |

### Value coercion

#### `recordValuesToData`

```ts
function recordValuesToData(recordValues: RecordValue[], elementsData: ElementData[]): Record<string, unknown>;
```

Build the form's initial `data` object — one entry per record value,
coerced to the right JS type via the matching element's dictionary.

| Parameter | Type | Description |
|---|---|---|
| `recordValues` | `RecordValue[]` |  |
| `elementsData` | `ElementData[]` |  |

#### `recordValuesToDisplayValues`

```ts
function recordValuesToDisplayValues(recordValues: RecordValue[]): Record<string, string>;
```

Per-field display values, keyed by element name. Used by the reference
widget (and others) to show the resolved label instead of the raw
sys_id / coded value.

| Parameter | Type | Description |
|---|---|---|
| `recordValues` | `RecordValue[]` |  |

### Write errors

#### `GlideWriteErrorKind`

```ts
type GlideWriteErrorKind = "business-rule-abort" | "acl" | "not-found" | "validation" | "transport" | "unknown";
```

What kind of failure this was, for callers that branch on it.

#### `GlideWriteError`

| Property | Type | Description |
|---|---|---|
| `kind` | `GlideWriteErrorKind` |  |
| `message` | `string` | Safe to render to an end user. Deliberately free of rule names and
sys_ids — see `detail` for those. |
| `detail?` | `string` | The server's raw `detail`, for logs and developer-facing surfaces. |
| `businessRule?` | `string` | Business rule name, when the failure was an abort and named one. |
| `status?` | `number` | HTTP status, when there was one. |
| `serverMessages?` | `ValidationFormMessage[]` | What the rule said for itself, via `gs.addErrorMessage`. Says *why*, where
`message` is only our generic fallback. |
| `cause` | `unknown` | The original thrown value, never discarded. |

#### `toGlideWriteError`

```ts
function toGlideWriteError(err: unknown): GlideWriteError;
```

Turn anything thrown by a write call into a `GlideWriteError`. Never
throws, and never loses the original value (it's kept on `cause`), so it is
safe to call in a `catch` without further guarding.

| Parameter | Type | Description |
|---|---|---|
| `err` | `unknown` |  |

#### `GlideWriteFailure`

An `Error` carrying a normalized `GlideWriteError`, so the write helpers
can keep throwing `Error` subclasses (callers, React error boundaries and
`instanceof Error` checks all keep working) while the structured detail rides
along on `.glideError`.

`message` is the user-safe text, not the axios string — that alone fixes the
reported symptom for any caller that only ever reads `err.message`.

**Constructors**

- `new GlideWriteFailure(glideError: GlideWriteError)`

**Properties**

- `glideError: GlideWriteError`

#### `throwGlideWriteError`

```ts
function throwGlideWriteError(err: unknown): never;
```

Normalize and rethrow. Used by the write helpers in `api.ts` so every failed
write surfaces the same shape.

| Parameter | Type | Description |
|---|---|---|
| `err` | `unknown` |  |

### List filters

#### `ListFilterOperator`

```ts
type ListFilterOperator = "is" | "isnot" | "startswith" | "endswith" | "contains" | "notcontains" | "isempty" | "isnotempty" | "in";
```

A column-filter operator. Mirrors the operators offered in a list's header
filter row (`is`, `contains`, `is empty`, …). The two `empty` operators are
unary — they need no value.

#### `ListFilter`

One column's active filter: an operator and (for non-unary operators) a
value. For `in`, `value` is a comma-joined list of raw values (e.g. the
choice codes picked from a column's multi-select filter, `"1,2"`).

| Property | Type | Description |
|---|---|---|
| `operator` | `ListFilterOperator` |  |
| `value` | `string` |  |

#### `ListFilters`

```ts
type ListFilters = Record<string, ListFilter>;
```

Active filters keyed by field name.

#### `ListFilterOperatorDef`

Catalogue entry describing one operator.

| Property | Type | Description |
|---|---|---|
| `value` | `ListFilterOperator` |  |
| `label` | `string` | Human label for the operator (menu text). |
| `query` | `string` | Encoded-query token placed after the field name (server-side). |
| `unary?` | `boolean` | No value input — the operator stands alone (e.g. `is empty`). |
| `hidden?` | `boolean` | Not offered in the operator menu — set programmatically instead. `in`
is driven by a column's choice multi-select (see `NowList`'s
`ColumnFilter`) rather than picked from the operator dropdown, since it
needs a value *list*, not the single text value the menu's other
operators collect. |

#### `LIST_FILTER_OPERATORS`

```ts
const LIST_FILTER_OPERATORS: ListFilterOperatorDef[];
```

Operator catalogue, in menu order. Matches the platform list filter row.

#### `getListFilterOperator`

```ts
function getListFilterOperator(value: ListFilterOperator): ListFilterOperatorDef;
```

Look up an operator's definition (label / query token / unary).

| Parameter | Type | Description |
|---|---|---|
| `value` | `ListFilterOperator` |  |

#### `DEFAULT_LIST_FILTER_OPERATOR`

```ts
const DEFAULT_LIST_FILTER_OPERATOR: ListFilterOperator;
```

The operator a freshly-opened filter defaults to (matches the platform).

#### `isListFilterActive`

```ts
function isListFilterActive(filter: ListFilter): filter is ListFilter;
```

A filter counts as "applied" when it can actually narrow the results: a unary
operator (`is empty` / `is not empty`) always does; a value operator does only
once its value is non-blank. Only applied filters build query clauses or take
part in matching.

| Parameter | Type | Description |
|---|---|---|
| `filter` | `ListFilter` |  |

#### `buildFilterQuery`

```ts
function buildFilterQuery(filters: ListFilters): string;
```

Encode the applied filters as ServiceNow query clauses joined by `^`, e.g.
`short_descriptionLIKEemail^priority=1`. Composed onto the base query so
filtering happens server-side alongside sort/group. Inactive (blank-value)
filters are skipped.

| Parameter | Type | Description |
|---|---|---|
| `filters` | `ListFilters` |  |

#### `recordMatchesFilters`

```ts
function recordMatchesFilters(record: ListRecord, filters: ListFilters): boolean;
```

Client-side counterpart of `buildFilterQuery`: a row passes when it
satisfies every applied filter. Text operators match against both the raw
value and the display value (case-insensitive); the `empty` operators test
the raw stored value.

| Parameter | Type | Description |
|---|---|---|
| `record` | `ListRecord` |  |
| `filters` | `ListFilters` |  |

### List loading

#### `LoadGlideListOptions`

```ts
type LoadGlideListOptions = Omit<RecordListVariables, "table">;
```

#### `LoadGlideListResult`

```ts
type LoadGlideListResult = RecordListResult;
```

#### `loadGlideList`

```ts
function loadGlideList(table: string, options: LoadGlideListOptions): Promise<RecordListResult>;
```

| Parameter | Type | Description |
|---|---|---|
| `table` | `string` |  |
| `options` | `LoadGlideListOptions` |  |

### Form loading

#### `LoadGlideFormResult`

| Property | Type | Description |
|---|---|---|
| `schema` | `JSONSchema7` |  |
| `ui` | `UISchema` |  |
| `data` | `Record<string, unknown>` |  |
| `displayValues` | `Record<string, string>` |  |
| `meta` | `LoadGlideFormMeta` |  |
| `formMessages` | `FormMessage[]` |  |
| `fieldMessages` | `FieldMessage[]` |  |
| `dataLookupFields` | `DataLookupField[]` | Fields driven by data-lookup definitions (e.g. `impact`/`urgency` →
`priority`). Empty when the table has none. Feed these to a data-lookup
runner to recompute derived fields as the user edits. |
| `actions` | `FormActionsResult \| None` | Platform UI actions (Save, Resolve, …) fetched in the same round-trip as
the layout. `null` when the instance doesn't expose the `uiActions`
backend — fall back to `fetchFormActions` for those. |

#### `LoadGlideFormMeta`

| Property | Type | Description |
|---|---|---|
| `sysId` | `string` |  |
| `modCount` | `number` | Optimistic-concurrency token. Send back on save to detect write conflicts. |
| `baseTable` | `string` |  |
| `canRead` | `boolean` |  |
| `isValid` | `boolean` |  |
| `lastErrorMessage` | `string` |  |
| `encodedRecord` | `string` | The record's serialized state — pass to data-lookup / reference calls. |

#### `LoadGlideFormOptions`

```ts
type LoadGlideFormOptions = Omit<FormQueryVariables, "table" | "sysId">;
```

#### `loadGlideForm`

```ts
function loadGlideForm(table: string, sysId?: string, options: LoadGlideFormOptions): Promise<LoadGlideFormResult>;
```

Fetch the schema + layout + record values for a Glide table (and
optionally a record). Omit `sysId` to request the empty form layout

| Parameter | Type | Description |
|---|---|---|
| `table` | `string` |  |
| `sysId` | `string` |  |
| `options` | `LoadGlideFormOptions` |  |

#### `toFormMessages`

```ts
function toFormMessages(result: LoadGlideFormResult): ValidationFormMessage[];
```

Normalize the messages the server attached to a form load into the same
shape client validation produces, so an adapter renders both through one
path. The record's `lastErrorMessage` comes first (it reports a failure);
`formMessages` follow in server order. Empty messages are dropped.

> These are **not** business-rule messages. `formMessages` only ever carries
> `ScopeConflictMessageEvaluator` output — the platform filters every other
> evaluator out of the extension point — so this is usually empty, and is
> non-empty mainly for an admin editing a record in another application's
> scope. A rule's `gs.addErrorMessage` is not reachable on the read path; it
> is reachable on the write path, via `readSessionMessages`.

| Parameter | Type | Description |
|---|---|---|
| `result` | `LoadGlideFormResult` |  |

### Session messages

#### `SESSION_MESSAGE_HEADERS`

```ts
const SESSION_MESSAGE_HEADERS: { X-WantSessionNotificationMessages: "true" };
```

Ask for the messages a rule pushed with `gs.addInfoMessage`. Spread into a
write request's headers.

Reading them *drains* the session's buckets, so only one request per save may
ask — a second reader gets an empty list. Hence writes only, never loads.

#### `stripMessageHtml`

```ts
function stripMessageHtml(html: string): string;
```

Reduce an HTML fragment to its text content, for form-load messages — the
scope-conflict ones are real HTML, naming the application as a link.

Lossy: an encoded `&lt;d&gt;` decodes to `<d>` and is then stripped as a tag.

| Parameter | Type | Description |
|---|---|---|
| `html` | `string` |  |

#### `readSessionMessages`

```ts
function readSessionMessages(payload: unknown): ValidationFormMessage[];
```

Read the session notifications off a write response, or off the error body of
one that failed — same place either way. Anything unrecognized yields `[]`:
these messages must never fail the write that carried them.

| Parameter | Type | Description |
|---|---|---|
| `payload` | `unknown` |  |

### GraphQL queries

#### `NOW_UI_FORM_OPERATION_NAME`

```ts
const NOW_UI_FORM_OPERATION_NAME: "nowUiForm";
```

GraphQL operation for fetching form layout + record from a ServiceNow
instance. POST to `/api/now/graphql`.

The SDL below is lifted (and trimmed) from sn-scripting-environment's
`formLayoutDataSource.js` (`QUERY_FRAGMENT` constant — see:
  sn-scripting-environment/src/main/sn/clientScript/dataProviders/
    dataSources/formLayoutDataSource.js
). That file is the canonical upstream definition of the `formLayout`
field selection.

Why we don't reuse the full `snFormDataConnected` persisted query from
sn-form:
  - `snFormDataConnected` is composed at runtime from 15+ data-source
    fragments (header, action, attachment, ribbon, sidebar, ...). There
    is no single SDL file to import.
  - We only render form layout + values in v1; the other ~14 fragments
    are wasted bytes for our use case.

What we keep vs. drop from the upstream fragment:
  - Kept: baseTable/table/sysId, isValidRecord/canReadRecord/lastErrorMessage,
          recordMetadata.modCount (for save-conflict detection),
          formMessages/fieldMessages, sectionLayout (so the renderer can
          group fields), recordValues + valuesList, elementsData with
          dictionary + Choice/Reference/Value polymorphic spreads, and the
          dependent-field metadata (dictionary.dependentField/dependentTable
          plus reference dependent/dependentOnField) so dependent choices and
          reference fields can scope their options to a controlling field,
          encodedRecord (the form's serialized state — needed by the data
          lookup + reference-qualifier calls), and a sibling
          GlideDataLookupQuery_Query.dataLookup selection that lists which
          fields are driven by data-lookup definitions (impact/urgency →
          priority, etc.) so the form can recompute them on change.
  - Dropped: catalog variables, related lists, formatters, annotations,
             field styles/states, highlightedValueStyle, fieldRegexPattern,
             fieldNowAssistContextMenu, domainSeparation, formSettings,
             formTabs, ~14 type-specific GlideLayout_*ElementType fragments
             for widgets we don't render (PhoneNumber, Currency, HTML,
             FileAttachment, SlushBucket, etc.).

TODO(sdl): As we add features (related lists, validators, ui policies,
client scripts, ribbon), re-extract or expand each section in place.
When upstream `formLayoutDataSource.js` changes its field selection
(rare), re-extract from the source file linked above.

#### `OPTIONAL_DICTIONARY_FIELDS`

```ts
const OPTIONAL_DICTIONARY_FIELDS: readonly ["readOnlyOption"];
```

Dictionary fields newer than the oldest instance schema we support. These
are requested when available but stripped on a `FieldUndefined` retry, so
an older instance that lacks the field degrades gracefully instead of
failing the whole query.

#### `buildFormQuery`

```ts
function buildFormQuery(omitFields: readonly string[]): string;
```

Build the form query. `omitFields` drops the named (optional) dictionary
fields from the selection — used to retry against instances whose schema
predates them. See `OPTIONAL_DICTIONARY_FIELDS`.

| Parameter | Type | Description |
|---|---|---|
| `omitFields` | `readonly string[]` |  |

#### `NOW_UI_FORM_QUERY`

```ts
const NOW_UI_FORM_QUERY: string;
```

The default query string, with all optional dictionary fields included.
Prefer `buildFormQuery` when you need to omit fields for a fallback.

### Reference fields

#### `REFERENCE_KEYWORD`

```ts
const REFERENCE_KEYWORD: "x-snc-reference";
```

Extension keyword the transform writes onto reference-field schemas.

#### `DEPENDENT_KEYWORD`

```ts
const DEPENDENT_KEYWORD: "x-snc-dependent";
```

Extension keyword marking a field whose options depend on another field —
a dependent choice list or a reference field with a field-driven reference
qualifier. Written by `transform.ts` onto both kinds.

#### `DependentExtension`

Shape of the `x-snc-dependent` extension on a dependent field's schema.

| Property | Type | Description |
|---|---|---|
| `field` | `string` | Controlling field whose value scopes this field's options. |
| `table?` | `string` | For dependent choices, the table the choice list is sourced from. |

#### `getDependentField`

```ts
function getDependentField(schema: JSONSchema7): string;
```

The name of the field this one depends on, or null when it's independent.
Reads the `x-snc-dependent` extension; a consumer can watch the named field
and refresh this field's options (choices / reference matches) when it
changes.

| Parameter | Type | Description |
|---|---|---|
| `schema` | `JSONSchema7` |  |

#### `ReferenceExtension`

Shape of the `x-snc-reference` extension on a field's JSON Schema.

| Property | Type | Description |
|---|---|---|
| `table?` | `string` |  |
| `displayField?` | `string` |  |
| `query?` | `string` | Optional pre-applied encoded query / reference qualifier. |

#### `ReferenceTarget`

Where a reference field points and what column it displays.

| Property | Type | Description |
|---|---|---|
| `table` | `string` | Target table (e.g. `sys_user`). |
| `displayField` | `string` | Field used as the display value (e.g. `name`). |

#### `ReferenceSelection`

The currently-stored value of a reference field.

| Property | Type | Description |
|---|---|---|
| `value` | `string` | Record sys_id stored on the field. |
| `label` | `string` | Human-readable label (display value), falling back to the sys_id. |

#### `ReferenceOption`

A normalized, selectable reference option from a lookup.

| Property | Type | Description |
|---|---|---|
| `value` | `string` | Record sys_id — the value stored on the field when chosen. |
| `label` | `string` | Display label (the referenceKey field's value). |
| `fields` | `Record<string, string>` | Secondary columns the platform surfaced, keyed by column name. |

#### `ReferenceQueryParams`

```ts
type ReferenceQueryParams = Pick<ReferenceDataVariables, "query" | "ignoreRefQual" | "referenceKey" | "overrideReferenceTable" | "orderByDisplayColumn">;
```

Query/filter params that scope a reference lookup.

#### `getReferenceExtension`

```ts
function getReferenceExtension(schema: JSONSchema7): ReferenceExtension;
```

Read the raw `x-snc-reference` extension, or null if absent/malformed.

| Parameter | Type | Description |
|---|---|---|
| `schema` | `JSONSchema7` |  |

#### `getReferenceTarget`

```ts
function getReferenceTarget(schema: JSONSchema7): ReferenceTarget;
```

The field's reference target. Returns null when the schema isn't a
reference field. `displayField` defaults to `name`.

| Parameter | Type | Description |
|---|---|---|
| `schema` | `JSONSchema7` |  |

#### `getReferenceSelection`

```ts
function getReferenceSelection(value: unknown, displayValue?: string): ReferenceSelection;
```

The field's current value, pairing the stored sys_id with its display
label. Returns null when there's no value. `displayValue` is the
server-resolved label (from the form layout's recordValues).

| Parameter | Type | Description |
|---|---|---|
| `value` | `unknown` |  |
| `displayValue` | `string` |  |

#### `getReferenceQueryParams`

```ts
function getReferenceQueryParams(schema: JSONSchema7, overrides: ReferenceQueryParams): ReferenceQueryParams;
```

Build the query/filter params for a lookup, seeded from the schema's
reference extension (its display field + any pre-applied query) and
merged with caller `overrides`. The server still applies the field's own
reference qualifier from (table, field) unless `ignoreRefQual` is set.

| Parameter | Type | Description |
|---|---|---|
| `schema` | `JSONSchema7` |  |
| `overrides` | `ReferenceQueryParams` |  |

#### `LookupReferencesOptions`

| Property | Type | Description |
|---|---|---|
| `table` | `string` | Parent record table (e.g. `sc_req_item`). |
| `field` | `string` | Reference field name on that table (e.g. `watch_list`). |
| `chars` | `string` | Typed text. A leading `*` makes it a "contains" search. |
| `sysId?` | `string` | Parent record sys_id, for reference-qualifier context. |
| `limit?` | `number` | Max rows. Defaults to 25. |
| `params?` | `ReferenceQueryParams` | Query/filter params, e.g. from `getReferenceQueryParams`. |
| `serializedChanges?` | `string` | The parent record's unsaved field values, serialized as a JSON object of
field name → value (see `serializeReferenceChanges`). The server
merges these onto the record before evaluating the field's reference
qualifier, so dependent references (e.g. a department filtered by the
just-picked company) reflect edits that haven't been saved yet. |

#### `lookupReferences`

```ts
function lookupReferences(options: LookupReferencesOptions): Promise<ReferenceOption[]>;
```

Look up reference records matching the typed text. The `chars` value is
passed through verbatim so ServiceNow's wildcard semantics are honored —
a leading `*` (e.g. `*abel`) performs a "contains" search, otherwise it's
"starts with". Returns the matched records mapped to `ReferenceOption`.

| Parameter | Type | Description |
|---|---|---|
| `options` | `LookupReferencesOptions` |  |

#### `serializeReferenceChanges`

```ts
function serializeReferenceChanges(data: Record<string, unknown>): string;
```

Serialize a record's live field values into the `serializedChanges` JSON the
`referenceDataRetriever` expects: a flat object of field name → string value.
Values are coerced to strings (matching how the platform serializes field
state). Only `null`/`undefined` are dropped — an empty string is kept, since
a *cleared* field must be sent as `""` so the server's reference qualifier
sees it as emptied rather than reverting to the saved value. (Fields that
were never set aren't present in `data`, so this doesn't flood the payload.)
Returns `undefined` when there's nothing to send, so callers can omit it.

| Parameter | Type | Description |
|---|---|---|
| `data` | `Record<string, unknown>` |  |

#### `toReferenceOption`

```ts
function toReferenceOption(record: ReferenceDataRecord): ReferenceOption;
```

Map a raw reference record to a normalized option.

| Parameter | Type | Description |
|---|---|---|
| `record` | `ReferenceDataRecord` |  |

### Layout transforms

#### `formLayoutToJsonSchema`

```ts
function formLayoutToJsonSchema(layout: FormLayout): JSONSchema7;
```

Build a JSON Schema from the GraphQL formLayout response. One property
per element; mandatory writable elements go into `required`.

Mandatory / read-only state is taken from the per-field `fieldStates`
(the platform's *effective* state, which honors UI policy, data policy,
and form-level mandatory overrides), falling back to the static
`dictionary` attributes when an element has no field state. A field made
mandatory by a UI policy reports `dictionary.isMandatory: false`, so
without this it would never enter `required` and the form would show no
required indicator.

| Parameter | Type | Description |
|---|---|---|
| `layout` | `FormLayout` |  |

#### `formLayoutToUiSchema`

```ts
function formLayoutToUiSchema(layout: FormLayout): UISchema;
```

Build a UI Schema from the GraphQL formLayout response. Sets per-field
widget hints (textarea/password) and populates `ui.layout.sections`
from `sectionLayout`.

| Parameter | Type | Description |
|---|---|---|
| `layout` | `FormLayout` |  |

### Glide types

#### `GraphQLFormLayoutResponse`

Response shapes returned by the `nowUiForm` GraphQL operation
(see `queries.ts`). Loose typing on optional fields — server may omit
them depending on field type / permissions / view config.

| Property | Type | Description |
|---|---|---|
| `data?` | `{ GlideLayout_Query?: { formLayout?: FormLayout \| None }; GlideDataLookupQuery_Query?: { dataLookup?: { ... } \| None }; GlideUIAction_Query?: { uiActions?: { ... } \| None } }` |  |
| `errors?` | `GraphQLError[]` |  |

#### `DataLookupDefinition`

One data-lookup definition (a row in `dl_definition`) that can set fields.

| Property | Type | Description |
|---|---|---|
| `name` | `string` |  |
| `sysId` | `string` |  |

#### `DataLookupField`

A field that participates in data lookups: when `field` changes, each of its
`definitions` is evaluated server-side and may set other fields (e.g. a
change to `impact` runs the Priority lookup, which sets `priority`).

| Property | Type | Description |
|---|---|---|
| `field` | `string` |  |
| `definitions` | `DataLookupDefinition[]` |  |

#### `DataLookupResult`

One recomputed field returned by the data-lookup endpoint.

| Property | Type | Description |
|---|---|---|
| `name` | `string` |  |
| `value` | `string` |  |
| `displayValue` | `string` |  |

#### `GraphQLError`

| Property | Type | Description |
|---|---|---|
| `message` | `string` |  |
| `path?` | `string \| number[]` |  |
| `extensions?` | `Record<string, unknown>` |  |

#### `FormLayout`

| Property | Type | Description |
|---|---|---|
| `baseTable` | `string` |  |
| `table` | `string` |  |
| `sysId` | `string` |  |
| `isValidRecord` | `boolean` |  |
| `canReadRecord` | `boolean` |  |
| `lastErrorMessage` | `string` |  |
| `encodedRecord` | `string` | The record's serialized state — sent to data-lookup / reference calls. |
| `recordMetadata` | `{ modCount: number }` |  |
| `formMessages` | `FormMessage[]` |  |
| `fieldMessages` | `FieldMessage[]` |  |
| `sectionLayout` | `SectionLayout[]` |  |
| `recordValues` | `RecordValue[]` |  |
| `elementsData` | `ElementData[]` |  |
| `fieldStates?` | `FieldState[]` | Effective per-field UI state (mandatory / readonly / hidden) after the
platform applies UI policy, data policy, and form mandatory overrides.
This is distinct from the static `dictionary` attributes: a field made
mandatory by a UI policy reports `dictionary.isMandatory: false` but
`fieldStates[].mandatory: true`. Optional — older instances may omit it. |

#### `FormMessage`

| Property | Type | Description |
|---|---|---|
| `message` | `string` |  |
| `level` | `string` | `"info"` \| `"warning"` \| `"error"`. Defaults to `"info"` server-side. |

#### `FieldMessage`

Per-field debug output (`GlideElement.getDebug()`), keyed by field name.
`type` is a free-form producer string, not a severity — `setError` writes
`"error"`, `element.debug(msg, type)` writes whatever it's passed.

| Property | Type | Description |
|---|---|---|
| `elementId` | `string` |  |
| `fieldMessages` | `{ type: string; message: string }[]` |  |

#### `SectionLayout`

A section is a list of rows. Each row is a list of "cells", and each
cell has a `fields` array (1+ field names rendered in that cell).
The default ServiceNow form layout is usually two-column.

| Property | Type | Description |
|---|---|---|
| `sysId` | `string` |  |
| `caption` | `string` |  |
| `captionDisplay` | `string` |  |
| `rows` | `SectionRow[]` |  |

#### `SectionRow`

```ts
type SectionRow = SectionCell[];
```

#### `SectionCell`

| Property | Type | Description |
|---|---|---|
| `fields` | `string[]` |  |

#### `RecordValue`

| Property | Type | Description |
|---|---|---|
| `name` | `string` |  |
| `value` | `string` |  |
| `displayValue` | `string` |  |
| `valuesList` | `{ value: string; displayValue: string }[]` | Populated for multi-valued fields (rare in the form context). |

#### `ElementData`

Per-field metadata. The `dictionary` block is always present; the
type-specific fields (`choices`, `reference`, `maxLength`, etc.) appear
depending on the element's runtime type (selected via `... on` spreads
in the SDL).

| Property | Type | Description |
|---|---|---|
| `name` | `string` |  |
| `dictionary` | `ElementDictionary` |  |
| `choices?` | `{ value: string; displayValue: string }[]` | Choice fields (and sometimes reference fields). |
| `reference?` | `string` | Reference target table — populated for ChoiceElementType + ReferenceElementType. |
| `referenceKey?` | `string` | Reference display field key. |
| `dependent?` | `boolean` | Reference fields: whether this field's reference qualifier depends on
another field's value (e.g. a CI filtered by the chosen company). |
| `dependentOnField?` | `string` | Reference fields: the controlling field name `dependent` refers to. |
| `maxLength?` | `number` | Multi-line / value fields. |
| `defaultRows?` | `number` |  |

#### `ElementDictionary`

| Property | Type | Description |
|---|---|---|
| `type` | `string` | Dictionary's `type` field — often matches `internalType` but can differ for compound types. |
| `name` | `string` |  |
| `label` | `string` |  |
| `fieldHint` | `string` |  |
| `canWrite` | `boolean` |  |
| `canRead` | `boolean` |  |
| `canCreate` | `boolean` |  |
| `internalType` | `string` | Authoritative type for widget dispatch (`string`, `boolean`, `integer`, `glide_date_time`, etc.). |
| `isMandatory` | `boolean` |  |
| `sys_readonly` | `boolean` |  |
| `attributes` | `{ name: string; value: string }[]` |  |
| `scope` | `string` |  |
| `schemaTableName` | `string` |  |
| `maxLength` | `number` |  |
| `dependentField?` | `string` | Controlling field this field's options depend on. For dependent choice
fields it names the field whose value filters the choice list; for
dependent reference fields it backs the reference qualifier. Empty when
the field is independent. |
| `dependentTable?` | `string` | For dependent choices, the table the dependent choices are sourced from. |
| `readOnlyOption?` | `string` | Optional — only present on instances whose schema defines it. Omitted
when querying an older instance that doesn't support the field. |

#### `ListFieldValue`

One field's value in a list row: the raw stored `value`, the human-readable
`displayValue`, and `link` set (truthy) for reference fields so the list can
style them.

| Property | Type | Description |
|---|---|---|
| `value` | `string` |  |
| `displayValue` | `string` |  |
| `link?` | `string` | Set for reference cells (the referenced record's sys_id). |

#### `ListRecord`

A normalized list row: the record's `sysId` plus a map of field name →
`ListFieldValue`. Produced by `import('./api').fetchRecordList`.

| Property | Type | Description |
|---|---|---|
| `sysId` | `string` |  |
| `fields` | `Record<string, ListFieldValue>` |  |
| `className?` | `string` | Record's table (GraphQL `className`). |
| `displayValue?` | `string` | Record's display value (its display field). |

#### `ListColumn`

Normalized column metadata from the list layout (`allColumns`).

| Property | Type | Description |
|---|---|---|
| `name` | `string` | Field name (key into `ListRecord.fields`). |
| `label` | `string` | Human label. |
| `internalType` | `string` | Glide internal type (`string`, `integer`, `reference`, `glide_date_time`, …). |
| `referenceTable?` | `string` | Target table when this column is a reference, else undefined. |
| `sortable` | `boolean` | Whether the platform allows sorting on this column. |
| `groupable?` | `boolean` | Whether the platform allows grouping by this column. |
| `isChoice?` | `boolean` | Whether the platform resolves this column against a `sys_choice` list. |

#### `GraphQLRecordListResponse`

| Property | Type | Description |
|---|---|---|
| `data?` | `{ GlideListLayout_Query?: { getListLayout?: RecordListLayout \| None } }` |  |
| `errors?` | `GraphQLError[]` |  |

#### `RecordListLayout`

| Property | Type | Description |
|---|---|---|
| `tableLabel` | `string` |  |
| `allColumns` | `RecordListColumnDef[]` |  |
| `layoutQuery` | `RecordListLayoutQuery \| None` |  |
| `metadata?` | `RecordListMetadata \| None` | Present (and populated) only on the grouped query. |

#### `RecordListMetadata`

List-level metadata. Grouping fields are set when a `GROUPBY` was applied.

| Property | Type | Description |
|---|---|---|
| `isGrouped?` | `boolean` |  |
| `groupedColumn?` | `string` | The field the platform grouped by (e.g. `type`). |
| `groupByDisplayValue?` | `string` | That field's label (e.g. `Type`). |

#### `RecordListColumnDef`

| Property | Type | Description |
|---|---|---|
| `columnName` | `string` |  |
| `internalType` | `string` |  |
| `columnData` | `{ label: string; fullLabel: string; internalType: string; isSortable: boolean; isGroupable: boolean; isChoice: boolean; referenceDisplayName: string; tableName: string } \| None` |  |

#### `RecordListLayoutQuery`

| Property | Type | Description |
|---|---|---|
| `table` | `string` |  |
| `count` | `number` | Total matching rows (`-1` when the count was omitted). |
| `groupCount?` | `number` | Number of groups, when the query was grouped. |
| `orderByColumn` | `string` |  |
| `orderByIsDescending` | `boolean` |  |
| `queryRows` | `RecordListQueryRow \| RecordListGroupRow[]` | Ungrouped: per-record leaf rows. Grouped (a `GROUPBY` clause was applied):
one `RecordListGroupRow` per bucket, each nesting its leaf rows. |

#### `RecordListQueryRow`

| Property | Type | Description |
|---|---|---|
| `className?` | `string` |  |
| `uniqueId?` | `string` |  |
| `displayValue?` | `string` |  |
| `rowData?` | `{ columnName: string; columnData: { displayValue: string; value: string; recordClassName: string; referenceKeySysId: string \| None } }[]` |  |

#### `GraphQLChoiceDataResponse`

| Property | Type | Description |
|---|---|---|
| `data?` | `{ GlideLayout_Query?: { choiceDataRetriever?: ChoiceDataRetriever \| None } }` |  |
| `errors?` | `GraphQLError[]` |  |

#### `ChoiceDataRetriever`

| Property | Type | Description |
|---|---|---|
| `choice` | `ChoiceDataOption[]` | The filtered choice list for the field (and controlling value, if any). |

#### `GraphQLChoiceDataBatchResponse`

Response shape for the batched `choiceDataRetriever` query (see
`fetchChoiceDataBatch`): one aliased `choiceDataRetriever` selection
per requested field, keyed by its alias (`f0`, `f1`, ...).

| Property | Type | Description |
|---|---|---|
| `data?` | `{ GlideLayout_Query?: Record<string, ChoiceDataRetriever \| None \| undefined> }` |  |
| `errors?` | `GraphQLError[]` |  |

#### `ChoiceDataOption`

One choice option: the stored `value` and its human-readable `label`.

| Property | Type | Description |
|---|---|---|
| `value` | `string` |  |
| `label` | `string` |  |

#### `RecordListGroupRow`

A grouped row (the `GROUP_ROW_TYPENAME` union member). Carries the bucket's
value/label and its server-side total `count`, with the group's leaf records
under `query`. Distinguished from a leaf row by the presence of `query`.

| Property | Type | Description |
|---|---|---|
| `displayValue?` | `string` | Group label — the grouped field's display value (e.g. `Defect`). |
| `value?` | `string` | Group raw value (e.g. `defect`). |
| `field?` | `string` | Grouped field name (e.g. `type`). |
| `aggregateQuery?` | `string` | Encoded query that filters to this group (e.g. `type=defect`). |
| `groupChoiceTable?` | `string` |  |
| `count?` | `number` | Total matching rows in this group, across all pages (not just loaded). |
| `query?` | `RecordListQueryRow[]` | The group's leaf records (a server page of the bucket). |

#### `ListGroup`

A normalized group bucket. Produced by `import('./api').fetchRecordList`
when a `groupBy` is requested.

| Property | Type | Description |
|---|---|---|
| `value` | `string` | Raw value of the grouped field (stable key). |
| `label` | `string` | Display label for the group (the field's display value). |
| `field` | `string` | The grouped field name. |
| `count?` | `number` | Server-side total for this group, across all matching rows. |
| `query?` | `string` | Encoded query that filters to this group. |
| `records` | `ListRecord[]` | The records returned for this group (a server page of the bucket). |

#### `GraphQLReferenceDataResponse`

| Property | Type | Description |
|---|---|---|
| `data?` | `{ GlideLayout_Query?: { referenceDataRetriever?: ReferenceDataRetriever \| None } }` |  |
| `errors?` | `GraphQLError[]` |  |

#### `ReferenceDataRetriever`

| Property | Type | Description |
|---|---|---|
| `totalCount` | `number` |  |
| `recentCount` | `number` |  |
| `matchesCount` | `number` |  |
| `referenceRecentDataList` | `ReferenceDataRecord[]` | Recently selected records for this field. |
| `referenceDataList` | `ReferenceDataRecord[]` | Records matching the typed `chars`. |

#### `ReferenceDataRecord`

| Property | Type | Description |
|---|---|---|
| `sysId` | `string` |  |
| `referenceKeyValue` | `string` | Display value — the referenceKey field's value (e.g. user's name). |
| `referenceData` | `{ key: string; value: string }[]` | Extra columns the platform surfaces for this reference (key/value). |

### Widget registry

#### `WidgetEntry`

| Property | Type | Description |
|---|---|---|
| `tester` | `Tester` |  |
| `widget` | `W` |  |

#### `WidgetRegistry`

**Constructors**

- `new WidgetRegistry()`

**Methods**

- `register(entry: WidgetEntry<W>): void`
- `setFallback(widget: W): void`
- `dispatch(schema: JSONSchema7, ui: UIOptions): W`
- `clear(): void`

#### `matchType`

```ts
function matchType(t: string): Tester;
```

| Parameter | Type | Description |
|---|---|---|
| `t` | `string` |  |

#### `matchFormat`

```ts
function matchFormat(f: string): Tester;
```

| Parameter | Type | Description |
|---|---|---|
| `f` | `string` |  |

#### `matchUiWidget`

```ts
function matchUiWidget(name: string): Tester;
```

| Parameter | Type | Description |
|---|---|---|
| `name` | `string` |  |

#### `matchKeyword`

```ts
function matchKeyword(k: string): Tester;
```

| Parameter | Type | Description |
|---|---|---|
| `k` | `string` |  |

### Schema helpers

#### `labelOf`

```ts
function labelOf(ctx: WidgetContext): string;
```

| Parameter | Type | Description |
|---|---|---|
| `ctx` | `WidgetContext` |  |

#### `hintOf`

```ts
function hintOf(ctx: WidgetContext): string;
```

| Parameter | Type | Description |
|---|---|---|
| `ctx` | `WidgetContext` |  |

#### `placeholderOf`

```ts
function placeholderOf(ctx: WidgetContext): string;
```

| Parameter | Type | Description |
|---|---|---|
| `ctx` | `WidgetContext` |  |

#### `isReadOnly`

```ts
function isReadOnly(ctx: FieldLike): boolean;
```

| Parameter | Type | Description |
|---|---|---|
| `ctx` | `FieldLike` |  |

#### `isDisabled`

```ts
function isDisabled(ctx: FieldLike): boolean;
```

| Parameter | Type | Description |
|---|---|---|
| `ctx` | `FieldLike` |  |

#### `isEditable`

```ts
function isEditable(ctx: WidgetContext): boolean;
```

True when the field accepts user edits — i.e. neither read-only nor disabled.
The single source of truth for "can the user change this?"; every adapter
(react/, ink/, …) routes focus/interaction through this rather than
re-deriving `!isReadOnly && !isDisabled` per widget.

| Parameter | Type | Description |
|---|---|---|
| `ctx` | `WidgetContext` |  |

#### `isInvalid`

```ts
function isInvalid(ctx: WidgetContext): boolean;
```

True when the field has validation errors from the last submit attempt.
The single source of truth for the invalid/`aria-invalid` state; every
widget routes its control's `invalid` prop through this rather than
re-deriving `!!ctx.errors?.length` itself.

| Parameter | Type | Description |
|---|---|---|
| `ctx` | `WidgetContext` |  |

#### `isDisplayMode`

```ts
function isDisplayMode(ctx: FieldLike): boolean;
```

True when the field should render as plain label/value text instead of an
interactive (or read-only) control. Driven by `ui:displaymode === "display"`.

| Parameter | Type | Description |
|---|---|---|
| `ctx` | `FieldLike` |  |

#### `displayStringOf`

```ts
function displayStringOf(ctx: WidgetContext): string;
```

The human-facing string for a field's current value, for read-only / display
rendering. Prefers a server-supplied `displayValue` (reference labels, choice
captions), then formats common primitives. Returns "" for empty values so the
caller can decide how to render a blank (e.g. an em dash).

| Parameter | Type | Description |
|---|---|---|
| `ctx` | `WidgetContext` |  |

#### `Option`

| Property | Type | Description |
|---|---|---|
| `value` | `string` |  |
| `label` | `string` |  |

#### `optionsOf`

```ts
function optionsOf(schema: JSONSchema7): Option[];
```

Resolve a select/radio option list from either `oneOf: [{const, title}]`
or `enum + enumNames`. Returns [] for non-enum schemas.

| Parameter | Type | Description |
|---|---|---|
| `schema` | `JSONSchema7` |  |

#### `withOptions`

```ts
function withOptions(schema: JSONSchema7, options: Option[]): JSONSchema7;
```

Copy of `schema` with its option list replaced by `options` (as `oneOf`).
Used to validate a dependent-choice field against its current, live-fetched
options instead of the load-time static list `optionsOf` would otherwise
read. Clears `enum`/`enumNames` so the new `oneOf` wins deterministically.

| Parameter | Type | Description |
|---|---|---|
| `schema` | `JSONSchema7` |  |
| `options` | `Option[]` |  |

#### `hasOptions`

```ts
function hasOptions(schema: JSONSchema7): boolean;
```

| Parameter | Type | Description |
|---|---|---|
| `schema` | `JSONSchema7` |  |

### Data-type validators

#### `containsOnlyChars`

```ts
function containsOnlyChars(allowed: string, value: string): boolean;
```

True when every character of `value` is in `allowed`.

| Parameter | Type | Description |
|---|---|---|
| `allowed` | `string` |  |
| `value` | `string` |  |

#### `TypeValidator`

```ts
type TypeValidator = (value: string) => string | None;
```

#### `DATA_TYPE_VALIDATORS`

```ts
const DATA_TYPE_VALIDATORS: Record<string, TypeValidator>;
```

### Validation engine

#### `FieldContext`

Everything a rule needs to judge one field.

| Property | Type | Description |
|---|---|---|
| `name` | `string` |  |
| `schema` | `JSONSchema7` |  |
| `value` | `unknown` |  |
| `data` | `Record<string, unknown>` | All current form values, for cross-field checks. |
| `required` | `boolean` |  |
| `internalType?` | `string` | Dictionary internal type (e.g. "ph_number"), when known. |
| `editable` | `boolean` | False for read-only / disabled / display fields — rules should skip. |

#### `RuleOutcome`

```ts
type RuleOutcome = { errors?: string[]; replace?: boolean } | undefined;
```

A rule's verdict for a field. `errors` add to the field's messages;
`replace: true` discards any errors from earlier rules for that field (used
by a custom field rule that fully owns validation).

#### `FieldRule`

A single validation rule, run against every field.

| Property | Type | Description |
|---|---|---|
| `name` | `string` |  |
| `validate` | `unknown` |  |

#### `ValidationFormMessage`

| Property | Type | Description |
|---|---|---|
| `message` | `string` |  |
| `level` | `"error" \| "info" \| "warning"` |  |

#### `ValidationResult`

| Property | Type | Description |
|---|---|---|
| `valid` | `boolean` |  |
| `fieldErrors` | `Record<string, string[]>` | Field name → error messages. Only failing fields appear. |
| `formMessages` | `ValidationFormMessage[]` | Aggregate summary messages (mandatory rollup, error rollup). |

#### `ValidationEngine`

**Methods**

- `use(rule: FieldRule): this`
    Insert a rule (runs after existing ones). Returns `this` for chaining.
- `remove(name: string): void`
    Remove a rule by name.
- `validateField(ctx: FieldContext): Promise<string[]>`
    Validate one field; returns its error messages (empty when valid).
- `validateForm(fields: FieldSpec[], data: Record<string, unknown>): Promise<ValidationResult>`
    Validate every field and aggregate into a `ValidationResult`.

#### `toFieldContext`

```ts
function toFieldContext(field: FieldSpec, data: Record<string, unknown>): FieldContext;
```

Build a `FieldContext` from a field spec and the current data.

| Parameter | Type | Description |
|---|---|---|
| `field` | `FieldSpec` |  |
| `data` | `Record<string, unknown>` |  |

#### `dataTypeRule`

```ts
function dataTypeRule(): FieldRule;
```

Built-in data-type validation, keyed by dictionary internal type (see
`DATA_TYPE_VALIDATORS`). Seeded by default in every engine.

#### `FieldValidateFn`

```ts
type FieldValidateFn = (input: { value: unknown; data: Record<string, unknown>; preventDefault: () => void }) => FieldValidateReturn | Promise<FieldValidateReturn>;
```

Callback for a per-field custom rule (see `customFieldRule`).

#### `customFieldRule`

```ts
function customFieldRule(fieldName: string, fn: FieldValidateFn): FieldRule;
```

A consumer's per-field validator (e.g. from `<NowField validate>`).
Calling `preventDefault()` marks the outcome authoritative — it discards the
built-in rules' errors for that field.

| Parameter | Type | Description |
|---|---|---|
| `fieldName` | `string` |  |
| `fn` | `FieldValidateFn` |  |

#### `createValidationEngine`

```ts
function createValidationEngine(): ValidationEngine;
```

Create an engine seeded with the default rules: mandatory, JSON-Schema
constraints, and built-in data-type validators.

#### `validateForm`

```ts
function validateForm(fields: FieldSpec[], data: Record<string, unknown>): Promise<ValidationResult>;
```

One-shot convenience: validate a form with a default engine.

| Parameter | Type | Description |
|---|---|---|
| `fields` | `FieldSpec[]` |  |
| `data` | `Record<string, unknown>` |  |

### Field validation

#### `hasValue`

```ts
function hasValue(value: unknown): boolean;
```

Empty string / whitespace / null / [] count as "no value".

| Parameter | Type | Description |
|---|---|---|
| `value` | `unknown` |  |

#### `isEditableField`

```ts
function isEditableField(field: FieldSpec): boolean;
```

A field the user cannot edit shouldn't be validated (they can't fix it).

| Parameter | Type | Description |
|---|---|---|
| `field` | `FieldSpec` |  |

#### `validateFieldValue`

```ts
function validateFieldValue(field: FieldSpec, value: unknown): string[];
```

Check a present value against its JSON-Schema constraints (`type` / `format`
/ `pattern` / length / bounds / `enum`). Emptiness is handled separately by
the mandatory rule. Returns the violation messages, empty when valid.

| Parameter | Type | Description |
|---|---|---|
| `field` | `FieldSpec` |  |
| `value` | `unknown` |  |

### Schema walking

#### `FieldSpec`

| Property | Type | Description |
|---|---|---|
| `name` | `string` | Property name (path key). |
| `schema` | `JSONSchema7` | Per-field JSON Schema (the value under `properties[name]`). |
| `required` | `boolean` | Whether this field is in the parent's `required` array. |
| `ui?` | `UIOptions` | Resolved UI options (looked up from `ui.fields[name]`). |

#### `UISchema`

| Property | Type | Description |
|---|---|---|
| `fields?` | `Record<string, UIOptions>` | Optional per-field hints, keyed by property name. |
| `layout?` | `UILayout` | Optional section/row layout. When present, adapters can render
sections + rows instead of the schema's declaration order. |

#### `UILayout`

Layout hint: form is laid out as sections; each section is a list of
rows; each row is a list of cells (one or more fields per cell).
Mirrors the shape returned by the Glide form layout query.

| Property | Type | Description |
|---|---|---|
| `sections` | `UISection[]` |  |

#### `UISection`

| Property | Type | Description |
|---|---|---|
| `sysId` | `string` |  |
| `caption` | `string` | Internal caption (may be empty). |
| `captionDisplay` | `string` | Display caption shown to the user. |
| `rows` | `UISectionRow[]` |  |

#### `UISectionRow`

```ts
type UISectionRow = UISectionCell[];
```

#### `UISectionCell`

| Property | Type | Description |
|---|---|---|
| `fields` | `string[]` |  |

#### `walkSchema`

```ts
function walkSchema(schema: JSONSchema7, ui?: UISchema): FieldSpec[];
```

Flatten a JSON Schema object root into an ordered list of field specs.
Returns [] for non-object schemas.

| Parameter | Type | Description |
|---|---|---|
| `schema` | `JSONSchema7` |  |
| `ui` | `UISchema` |  |

## Part II — `@servicenow/react-components`

One page per component, hook, and utility. Each has a worked example that is
typechecked against the source, a props table generated from it, and notes on when
to reach for something else.

### Summary

_Summarized list — primary exports only (components, hooks, utility
functions); supporting prop/option types are in the full reference below._

**Schema-driven components**

- `UnknownFieldError` — Thrown by `validateField(name)` for a name not in this form.
- `NowForm` — a record form, from a table or from a JSON Schema.
- `NowField` — per-field overrides, custom rendering, and field-level validation.
- `NowList` — a record list with server-side sorting, filtering, grouping, and paging.
- `NowFormActions` — a form's action bar, rendered anywhere on the page.
- `FieldWrapper` — the label-and-layout wrapper every widget renders inside.
- `useFormActions` — Read the nearest form's action state.
- `NowFormProvider`
- `buildDefaultActions` — Build the default action set for the current form.

**Form controls**

- `Checkbox` — an independent on/off choice, with an indeterminate state.
- `Input` — a single-line field, plus the `Field` label/hint/error wrapper.
- `Field`
- `RadioGroup` — a few mutually exclusive options, all visible.
- `RadioItem`
- `ReadOnlyValue` — a resolved value shown in an input's shape.
- `Select` — a dropdown over a known list.
- `SelectGroup`
- `SelectValue`
- `SelectTrigger`
- `SelectContent`
- `SelectItem`
- `SelectLabel`
- `SelectSeparator`
- `Slider` — a number, or a range, on a bounded scale.
- `Switch` — a setting that applies immediately.
- `Textarea` — multi-line prose.
- `Toggle` — a two-state button, standalone or segmented.
- `ToggleGroup`
- `ToggleGroupItem`
- `Typeahead` — type-to-search over an async list.

**Overlays**

- `AlertDialog` — confirm something destructive.
- `AlertDialogTrigger`
- `AlertDialogAction`
- `AlertDialogCancel`
- `AlertDialogContent`
- `AlertDialogTitle`
- `AlertDialogDescription`
- `AlertDialogFooter`
- `ContextMenu` — right-click shortcuts.
- `ContextMenuTrigger`
- `ContextMenuGroup`
- `ContextMenuSub`
- `ContextMenuRadioGroup`
- `ContextMenuContent`
- `ContextMenuItem`
- `ContextMenuCheckboxItem`
- `ContextMenuRadioItem`
- `ContextMenuLabel`
- `ContextMenuSeparator`
- `ContextMenuSubTrigger`
- `ContextMenuSubContent`
- `Dialog` — a modal panel for a focused task.
- `DialogTrigger`
- `DialogClose`
- `DialogContent`
- `DialogTitle`
- `DialogDescription`
- `DialogFooter`
- `DropdownMenu` — a menu of actions on a button.
- `DropdownMenuTrigger`
- `DropdownMenuGroup`
- `DropdownMenuSub`
- `DropdownMenuRadioGroup`
- `DropdownMenuContent`
- `DropdownMenuItem`
- `DropdownMenuCheckboxItem`
- `DropdownMenuRadioItem`
- `DropdownMenuLabel`
- `DropdownMenuSeparator`
- `DropdownMenuSubTrigger`
- `DropdownMenuSubContent`
- `HoverCard` — a preview card on hover.
- `HoverCardTrigger`
- `HoverCardContent`
- `Popover` — a non-modal panel for small interactive content.
- `PopoverTrigger`
- `PopoverClose`
- `PopoverAnchor`
- `PopoverContent`
- `TooltipProvider`
- `Tooltip` — a short label on hover or focus.
- `TooltipTrigger`
- `TooltipContent`

**Layout and navigation**

- `Accordion` — stacked collapsible sections.
- `AccordionItem`
- `AccordionTrigger`
- `AccordionContent`
- `Card` — a bordered container with header/body/footer slots.
- `CardHeader`
- `CardTitle`
- `CardSubtitle`
- `CardBody`
- `CardFooter`
- `NavigationMenu` — a top-level nav bar with panels.
- `NavigationMenuList`
- `NavigationMenuItem`
- `NavigationMenuTrigger`
- `NavigationMenuLink`
- `NavigationMenuContent`
- `NavigationMenuViewport`
- `ScrollArea` — a bounded region with styled scrollbars.
- `Separator` — a rule between groups.
- `Tabs` — alternative views of one subject.
- `TabsList`
- `TabsTrigger`
- `TabsContent`

**Display**

- `Avatar` — a person's picture, with an initials fallback.
- `Badge` — a small inline status or category label.
- `Button` — a clickable action.
- `Progress` — how far along something is.

**Hooks**

- `useGlideForm` — load a record's schema, layout, and data.
- `useGlideList` — load a page of records.
- `useGlideSubmit` — insert or update a record.
- `useGlideDelete` — delete a record.
- `useGlideActions` — the record's platform UI Actions.
- `useReferenceLookup` — debounced reference-field search.
- `useDataLookup` — recompute derived fields as the user edits.
- `useDependentChoices` — keep a dependent choice list in sync.
- `useFormDirty` — Read the nearest form's dirty state.
- `useBeforeUnload`
- `useDirtyCheck`

**Utilities**

- `registerWidget`
- `setFallbackWidget`
- `dispatchWidget`
- `clearWidgets`
- `cx` — join class names.
- `registerDefaultWidgets`

### Schema-driven components

The reason the package exists — point them at a ServiceNow table and they fetch, render, and save.

#### NowForm

A form built from a JSON Schema — or, in table mode, from a ServiceNow table.

```ts
import { NowForm } from "@servicenow/react-components/NowForm";
```

##### When to use

- **Table mode** — to render a record form for a Glide table. The form fetches the
  schema, the platform's UI layout, and the record, then saves through the Glide
  record API. This is the reason the package exists.
- **Schema mode** — to render a form from a JSON Schema you supply, owning submit
  yourself. Use it for non-Glide data, or when you need to transform the schema
  first (see [`useGlideForm`](#useglideform)).

The two are mutually exclusive at the type level: `table` and `schema` can't both
be passed.

##### Basic usage

```tsx
import { NowField } from "@servicenow/react-components/NowField";
import { NowForm } from "@servicenow/react-components/NowForm";

export default function Example() {
	return (
		// Table mode: the form fetches the schema, the UI layout, and the record,
		// then saves through the Glide record API on submit. Nothing else to wire.
		<NowForm
			table="incident"
			sysId="1c741bd70b2322007518478d83673af3"
			submitLabel="Update"
			onSubmit={async (event) => {
				// Runs after the built-in validation passes and before the save.
				if (!event.data.short_description) {
					event.setFieldErrors({
						short_description: ["Give the incident a summary."],
					});
					event.preventDefault();
				}
			}}
			onDeleted={() => console.log("navigate back to the list")}
		>
			{/* Children layer overrides on top of the platform layout. */}
			<NowField name="short_description" label="Summary" />
			<NowField name="description" widget="textarea" rows={5} />
		</NowForm>
	);
}
```

Schema mode, for comparison:

```tsx
<NowForm
	schema={schema}
	ui={ui}
	data={data}
	onChange={setData}
	onSubmit={async (event) => {
		await api.save(event.data);
	}}
/>
```

##### Props

###### `NowForm`

One of `NowFormTableProps` or `NowFormSchemaProps`, documented below — the two are mutually exclusive.

###### `NowFormCommonProps`

Props accepted in both modes.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `selective` | `boolean` | No | `false` | Show only the fields listed in `<NowField>` children, in markup order. |
| `className` | `string` | No | - | Extra class on the form element. |
| `onSubmit` | `SubmitHandler` | No | - | Submit handler. Receives `{ data, preventDefault }`. The auto-wired default save (Glide, table mode) runs after this resolves UNLESS the consumer calls `preventDefault()`. Omit this prop to run the default with no intercept. |
| `onDelete` | `DeleteHandler` | No | - | Delete handler. Receives `{ data, preventDefault }`. In table mode the auto-wired Glide delete runs after this resolves unless you call `preventDefault()`. Providing this (or running in table mode) surfaces a Delete action in the footer — but only when editing an existing record. |
| `onDeleted` | `() => void` | No | - | Called after a delete succeeds — e.g. to navigate away from the record. |
| `deletable` | `boolean` | No | `true` | Whether the Delete action is available. Defaults to `true`, so a table-mode form (which has an auto-wired Glide delete) shows Delete when editing an existing record. Set `false` to suppress it. In schema mode Delete only appears when you also provide `onDelete`. |
| `onCancel` | `() => void` | No | - | Cancel handler. Providing this surfaces a Cancel action in the footer. |
| `actions` | `FormAction[]` | No | - | Override the footer actions entirely. When set, the default Save/Delete/Cancel set is not built — you render exactly these. |
| `hideActions` | `boolean` | No | `false` | Suppress the built-in footer action bar. The actions are still computed and published to the nearest `NowFormProvider`, so you can render them elsewhere (e.g. a header) with `<NowFormActions>`. |
| `mode` | `FormMode` | No | `"edit"` | Whether the form is creating a new record or editing an existing one. Drives mode-aware actions (Delete hides in `"create"`). Derived from the sys_id in table mode. |
| `submitLabel` | `string` | No | `"Save"` | Label for the default Save button. |
| `deleteLabel` | `string` | No | `"Delete"` | Label for the default Delete button. |
| `cancelLabel` | `string` | No | `"Cancel"` | Label for the default Cancel button. |
| `messageOptions` | `FormMessageOptions` | No | - | How the form renders server-authored messages. |
| `readOnly` | `boolean` | No | - | Render every field read-only. A per-field `ui:readonly` (or `<NowField readOnly>`) still wins, so individual fields can opt back into editing. Useful for record-view screens. |
| `displayMode` | `'edit' \| 'display'` | No | `"edit"` | `"display"` renders every field as plain label/value text (no input chrome) — a flat read-only view. `"edit"` renders controls. A per-field `ui:displaymode` overrides this. |
| `children` | `React.ReactNode` | No | - | `<NowField>` markers, plus any other content to render in the form. |

###### `NowFormTableProps`

Table-mode props: the form fetches its own schema, UI, and record for `table` / `sysId` and saves via the Glide record API.

Accepts every prop of `NowFormCommonProps`.

###### `NowFormSchemaProps`

Schema-mode props: the consumer supplies the JSON Schema and data, and owns the submit wiring.

Accepts every prop of `NowFormCommonProps`.

##### Types

| Type | Definition | Description |
| --- | --- | --- |
| `FormMessage` | `ValidationFormMessage` | A form-level message (mandatory/error summary, or consumer-supplied). |

###### `FormMessageOptions`

How the form renders server-authored messages.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `showServerDetail` | `boolean` | No | - | Also render the server's raw failure detail alongside the friendly message. The platform's abort text names the business rule and its sys_id — exactly what a developer or admin wants and what an end user should not be shown, so it's off by default. Turn it on for admin consoles and dev surfaces. |
| `stripMarkup` | `boolean` | No | `true` | Reduce business-rule messages to their text content before rendering. On by default: a rule may pass markup to `gs.addInfoMessage`, and a surface rendering text would show it verbatim. Pass `false` to keep the text exactly as sent — worth it if your rules write literal markup they expect to survive, since stripping costs an encoded `&lt;tag&gt;`. |

###### `UnknownFieldError`

Thrown by `validateField(name)` for a name not in this form. Distinct from `Error` so `handleSubmit` can tell a typo'd field name (programmer error) apart from a real submit failure — it fails loud in dev instead of showing a misleading `submitError` banner to the end user.

###### `SubmitEvent`

Argument passed to a consumer's `onSubmit`. The built-in validation (mandatory + JSON-Schema + data-type) has already passed by the time this runs; the form's default save runs AFTER your handler resolves, UNLESS you call `preventDefault()`. Async handlers are awaited first, so the default never races your code. For custom form-wide validation, do it here: run your checks (optionally reusing the engine via `validateField` / `validateForm`), surface messages with `setFieldErrors` / `setFormMessages`, and `preventDefault()` to stop the save. - Throwing from the handler counts as preventing the default; the thrown error is surfaced as `submitError` on the form. - `preventDefault()` is idempotent. - In schema mode (BYO) there's no default save, so `preventDefault` is a no-op.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `Record<string, unknown>` | Yes | - | Current form values at the moment the user clicked Save. |
| `preventDefault` | `() => void` | Yes | - | Skip the auto-wired default save (Glide save + reload in table mode). No-op in schema mode (BYO — no default). |
| `validateField` | `(name: string) => Promise<string[]>` | Yes | - | Run the validation engine on one field; returns its error messages. Throws `UnknownFieldError` for a name not in this form — a programmer error, not a submit failure. |
| `validateForm` | `() => Promise<ValidationResult>` | Yes | - | Run the validation engine on the whole form. |
| `setFieldErrors` | `(errors: Record<string, string[]>) => void` | Yes | - | Merge field errors into the form's inline error UI — keys not present in `errors` are left untouched, so independent checks can each report their own field without clobbering one another. |
| `setFormMessages` | `(messages: FormMessage[]) => void` | Yes | - | Append summary messages to the form's error UI (does not replace existing messages from this or an earlier `setFormMessages` call). |

###### `DeleteEvent`

Argument passed to a consumer's `onDelete`. Mirrors `SubmitEvent`: the form's default delete (Glide delete in table mode) runs AFTER your handler resolves, UNLESS you call `preventDefault()`. Use the intercept to confirm-with-your-own-modal, run a soft delete, or replace the default entirely.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `Record<string, unknown>` | Yes | - | Current form values at the moment the user clicked Delete. |
| `preventDefault` | `() => void` | Yes | - | Skip the auto-wired default delete. No-op in schema mode. |

##### Submit

`onSubmit` is an **intercept**, not a replacement. Built-in validation (mandatory
fields, JSON-Schema constraints, data types) has already passed by the time it
runs, and in table mode the default Glide save runs *after* your handler resolves —
unless you call `preventDefault()`.

```tsx
onSubmit={async (event) => {
	const message = await checkAvailability(event.data.username);
	if (message) {
		event.setFieldErrors({ username: [message] });
		event.preventDefault(); // stop the save
	}
}}
```

Worth knowing:

- Async handlers are awaited before the default runs, so the default never races
  your code.
- Throwing counts as preventing the default; the error surfaces as the form's
  `submitError`.
- `preventDefault()` is idempotent.
- In schema mode there's no default save, so `preventDefault()` is a no-op.

`SubmitEvent` also carries `validateField`, `validateForm`, `setFieldErrors`, and
`setFormMessages` — the pieces you need for form-wide validation without
reimplementing the engine. See the Types section above.

##### Delete

`onDelete` mirrors `onSubmit`: the default Glide delete runs after your handler
unless you prevent it. The Delete action appears when a delete is wired *and* the
record exists — it's hidden in create mode, since there's nothing to delete yet.

`deletable={false}` suppresses it in table mode. In schema mode Delete only appears
if you pass `onDelete`.

##### Fields and overrides

`children` are [`NowField`](#nowfield) markers. They render nothing
themselves — the form reads their props and layers them over what the schema says:

```tsx
<NowForm table="incident" sysId={sysId}>
	<NowField name="short_description" label="Summary" />
	<NowField name="description" widget="textarea" rows={6} />
</NowForm>
```

With `selective`, the markers become the whole field list, in markup order.
Without it, they're overrides on top of the platform layout.

##### Actions

The footer is built from the form's state: Save when a submit is wired, the
record's platform UI Actions in table mode, Delete when applicable, Cancel when
`onCancel` is given. Replace the set entirely with `actions`, or move the bar
elsewhere with `hideActions` plus
[`NowFormActions`](#nowformactions).

##### Read-only and display mode

Two different things:

- `readOnly` keeps the input chrome but blocks editing. A per-field
  `ui:readonly` still wins, so individual fields can opt back in.
- `displayMode="display"` drops the chrome and renders flat label/value text — the
  better choice for a record-view screen.

##### Accessibility

- The form renders a real `<form>` with an `id`, which is what lets a Save button
  outside it (`form={formId}`) still submit.
- Field labels, required markers, and hint tooltips come from
  [`FieldWrapper`](#fieldwrapper). A read-only or display-mode field drops the
  required marker, since it can't be filled in.
- Validation messages render inline per field and as a form-level summary; the
  widgets set `aria-invalid` from the same state.
- Custom widgets are yours to make accessible. Render inside `FieldWrapper` and it
  handles the label wiring for you.

#### NowField

A marker inside [NowForm](#nowform) that overrides one field.

```ts
import { NowField } from "@servicenow/react-components/NowField";
```

##### When to use

- To override a single field's label, widget, placeholder, or read-only state.
- To choose which fields render, and in what order (with the form's `selective`).
- To take over a field's rendering completely, via `render`.
- To add field-level validation, via `validate`.

##### Basic usage

```tsx
import { Badge } from "@servicenow/react-components/Badge";
import { NowField } from "@servicenow/react-components/NowField";
import { NowForm } from "@servicenow/react-components/NowForm";

export default function Example() {
	return (
		// `selective` — render exactly these fields, in this order, and nothing
		// else from the schema.
		<NowForm table="incident" sysId="a9e9c33d" selective>
			<NowField name="number" readOnly />

			<NowField
				name="short_description"
				label="Summary"
				placeholder="One line, no punctuation"
			/>

			{/* Force a widget the schema wouldn't have picked. */}
			<NowField name="description" widget="textarea" rows={6} />

			{/* Field-level validation, run at submit alongside the built-in rules. */}
			<NowField
				name="assigned_to"
				validate={({ value, data }) =>
					data.state === "2" && !value
						? "In-progress incidents need an assignee."
						: null
				}
			/>

			{/* `render` takes over the field completely — everything but `name`
			    is ignored. */}
			<NowField
				name="priority"
				render={(ctx) => (
					<Badge tone={ctx.value === "1" ? "negative" : "neutral"}>
						P{String(ctx.value)}
					</Badge>
				)}
			/>
		</NowForm>
	);
}
```

##### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - | JSON Schema property name. |
| `widget` | `string` | No | - | Force a specific widget (`'textarea'`, `'radio'`, `'password'`, custom names). |
| `label` | `string` | No | - | Override the field label. |
| `description` | `string` | No | - | Help text shown below the field. |
| `placeholder` | `string` | No | - | Placeholder text for the input. |
| `readOnly` | `boolean` | No | - | Mark this field as read-only. |
| `disabled` | `boolean` | No | - | Disable the field. |
| `rows` | `number` | No | - | Hint for textarea row count. |
| `uiOptions` | `UIOptions` | No | - | Escape hatch for less-common UI Schema keys (`'ui:options'` etc.). Merged into the resolved UI options ABOVE the schema-derived defaults but BELOW the typed props above. |
| `render` | `(ctx: NowFieldRenderContext) => React.ReactNode` | No | - | Custom render. When provided, everything except `name` is ignored and the function fully owns the field's UI. |
| `validate` | `FieldValidateHandler` | No | - | Custom validation for this field, run on submit. See `FieldValidateHandler`. |

##### Types

| Type | Definition | Description |
| --- | --- | --- |
| `NowFieldRenderContext` | `WidgetContext` |  |
| `FieldValidateHandler` | `(event: FieldValidateEvent) => string \| string[] \| null \| void \| Promise<string \| string[] \| null \| void>` | Per-field validator. Return one or more error messages to mark the field invalid, or `null`/`undefined`/`void` when it's valid. Runs at submit, alongside (or, via `preventDefault`, instead of) the built-in rules. |

###### `FieldValidateEvent`

Argument passed to a field-level `validate`. Calling `preventDefault()` makes this validator's result authoritative for THIS field — it discards any errors from the built-in rules (mandatory, JSON-Schema, data-type), not just the JSON-Schema constraint check.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `unknown` | Yes | - | Current value of this field. |
| `data` | `Record<string, unknown>` | Yes | - | All current form values (for cross-field checks). |
| `preventDefault` | `() => void` | Yes | - | Discard the built-in rules' errors for this field, keeping only this validator's. |

##### It renders nothing

This component returns `null`. The form collects the markers from `children`,
reads their props into an override map keyed by `name`, and dispatches widgets
itself. Two consequences:

- A marker must be a direct child of the form. Wrapping one in your own component
  or a `<div>` hides it from the collection pass.
- There's no DOM to style. Layout comes from the form.

##### Precedence

For one field, highest wins:

1. `render` — if set, everything except `name` is ignored.
2. Markup props on the marker (`widget`, `label`, `description`, …).
3. `uiOptions` on the marker.
4. The UI Schema's `ui.fields[name]`.
5. JSON Schema defaults.

`uiOptions` is the escape hatch for less-common UI Schema keys, and it sits *above*
the schema-derived defaults but *below* the typed props — so a `label` prop still
beats a `label` inside `uiOptions`.

##### Selective vs. override mode

The same markup means different things depending on the form's `selective` prop:

```tsx
{/* Override mode: the platform layout renders, with these tweaks applied. */}
<NowForm table="incident" sysId={sysId}>
	<NowField name="description" widget="textarea" rows={6} />
</NowForm>

{/* Selective mode: exactly these fields, in this order, and nothing else. */}
<NowForm table="incident" sysId={sysId} selective>
	<NowField name="number" readOnly />
	<NowField name="short_description" />
</NowForm>
```

##### Validation

`validate` runs at submit, alongside the built-in rules, and receives the field's
`value` plus all of `data` — so cross-field checks work. Return a message (or
several) to mark the field invalid, or nothing when it's valid.

Calling `preventDefault()` makes your validator authoritative for that field: it
discards the built-in errors — mandatory, JSON-Schema, *and* data-type — not just
the constraint check. Use it when the built-in message is wrong for the field, not
to silence a rule you'd rather not satisfy.

```tsx
<NowField
	name="close_notes"
	validate={({ value, data, preventDefault }) => {
		if (data.state !== "6") return null; // only when resolving
		if (!value) {
			preventDefault();
			return "Explain how it was resolved before closing.";
		}
	}}
/>
```

Async validators are awaited, so a server check is fine here.

##### Custom rendering

`render` receives the field's `WidgetContext` — value, schema, UI options,
`setValue`, `errors` — and fully owns the field's UI. Wrap the result in
[`FieldWrapper`](#fieldwrapper) to keep the form's label, required marker, and
hint tooltip:

```tsx
<NowField
	name="priority"
	render={(ctx) => (
		<FieldWrapper ctx={ctx}>
			<PriorityPicker value={ctx.value} onChange={ctx.setValue} />
		</FieldWrapper>
	)}
/>
```

For a widget you want on *every* form rather than one field, register it in the
[widget registry](#registry) instead.

#### NowList

A record list styled like the ServiceNow Workspace list.

```ts
import { NowList } from "@servicenow/react-components/NowList";
```

##### When to use

- **Table mode** — to list records from a Glide table. The list fetches its own
  rows, and sorting, per-column filtering, grouping, and paging all happen
  server-side against the real result set.
- **Data mode** — to render rows you already have. The same UI, with sorting,
  filtering, and grouping applied client-side over what you passed.

The two are mutually exclusive at the type level: `table` and `records` can't both
be passed. This mirrors [NowForm](#nowform)'s two modes.

##### Basic usage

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

Data mode, for comparison:

```tsx
<NowList records={records} columns={columns} caption="Search results" />
```

##### Props

###### `NowList`

One of `NowListTableProps` or `NowListDataProps`, documented below — the two are mutually exclusive.

###### `NowListCommonProps`

Props accepted in both modes.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `columns` | `NowListColumn[]` | No | - | Columns to render, in order. When omitted, they're inferred — from the list layout in table mode, from the first row's fields in data mode. |
| `className` | `string` | No | - | Extra class on the list root. |
| `caption` | `React.ReactNode` | No | - | Accessible list title, shown above the table. |
| `onRowClick` | `(record: ListRecord) => void` | No | - | Called when a row is clicked or activated via keyboard. Makes rows interactive. |
| `getRowKey` | `(record: ListRecord, index: number) => string` | No | - | Row key. Defaults to the record's sys_id (falling back to index). |
| `emptyMessage` | `React.ReactNode` | No | `"No records."` | Shown when there are zero rows. |
| `defaultGroupBy` | `string` | No | - | Group rows by a field, rendering each distinct value as a collapsible section with a header and row count. Table mode: grouping is server-side (a `GROUPBY` clause), so each group's count is the true total across all matching rows, and the footer pages through the groups (total from the layout's `groupCount`); the size selector sets how many rows show per group. Data mode: grouping is client-side over the supplied rows. Either way the label is the field's display value. |
| `hideFilter` | `boolean` | No | `false` | Hide per-column filtering. By default the list shows a filter row below the header (toggleable via the toolbar button) where each column gets an operator (`is`, `contains`, `is empty`, …) and a value, plus a remove button once applied. Filtering is server-side in table mode (composed into the query) and client-side in data mode. Set `hideFilter` to drop the filter UI entirely; opt individual columns out with `column.filterable: false`. |

###### `NowListTableProps`

Table-mode props: the list fetches its own rows for `table`, with server-side sorting, filtering, grouping, and pagination.

Accepts every prop of `NowListCommonProps`.

###### `NowListDataProps`

Data-mode props: the consumer supplies the rows and owns fetching. Sorting, filtering, and grouping are applied client-side.

Accepts every prop of `NowListCommonProps`.

##### Types

| Type | Definition | Description |
| --- | --- | --- |
| `NowListFilterOperator` | `ListFilterOperator` |  |
| `NowListFilter` | `ListFilter` |  |
| `NowListFilters` | `ListFilters` |  |

###### `NowListColumn`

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

###### `NowListSort`

Sort state: a field and direction.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `field` | `string` | Yes | - | Field name to order by. |
| `dir` | `'asc' \| 'desc'` | Yes | - | Ascending or descending. |

##### Columns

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
put a [Badge](#badge) or a link in a cell.

`internalType` and `isChoice` are populated from the layout in table mode. They
drive the filter row's behaviour and aren't meant to be set by hand.

##### Sorting, filtering, grouping, paging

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

##### Rows

`onRowClick` makes rows interactive and receives the whole record. `getRowKey`
defaults to the record's sys_id, falling back to the index — override it for a
result set without sys_ids.

##### Accessibility

- The list is a real `<table>`, so row and column relationships are announced.
  `caption` names it — pass one; a table with no caption is a table a screen-reader
  user has to infer from context.
- Rows made interactive by `onRowClick` are keyboard-activatable, so a keyboard user
  gets the same behaviour as a click.
- Sortable headers expose the current sort state, so the direction is announced
  rather than only shown by the caret.
- `emptyMessage` covers the zero-row state (default: "No records."). Say something
  useful for a filtered list — "No incidents match this filter" beats "No records".

#### NowFormActions

A form's action bar, rendered wherever you want it.

```ts
import {
	NowFormActions,
	NowFormProvider,
	useFormActions,
} from "@servicenow/react-components/NowForm";
```

Note the import path: these live on the form's own entry so the bar and the form
share one React context. Importing them from a different subpath would give you two
contexts and a bar that never binds.

##### When to use

- To put Save / Delete / Cancel in an app header or toolbar instead of the form's
  footer.
- To render the same actions in two places at once, sharing one run state.

[NowForm](#nowform) renders this internally as its footer, so you
only reach for it directly when the bar belongs somewhere else.

##### Basic usage

```tsx
import {
	NowForm,
	NowFormActions,
	NowFormProvider,
} from "@servicenow/react-components/NowForm";

export default function Example() {
	return (
		// The provider scopes the region. The form publishes its live actions into
		// it; the bar in the header renders them and shares their run state, so
		// pressing Save up there disables the rest and shows the same errors.
		<NowFormProvider>
			<header
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					padding: 12,
				}}
			>
				<h2 style={{ margin: 0 }}>INC0010023</h2>
				<NowFormActions />
			</header>

			{/* `hideActions` drops the footer bar; the actions still publish. */}
			<NowForm table="incident" sysId="a9e9c33d" hideActions />
		</NowFormProvider>
	);
}
```

##### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | `string` | No | - | Extra class on the action bar container. |

##### Types

_`NowFormActions` exports no additional types._

##### The action model

| Type | Definition | Description |
| --- | --- | --- |
| `FormMode` | `'create' \| 'edit'` | Whether the form is creating a new record or editing an existing one. |

###### `FormActionContext`

Live form state handed to every action predicate and handler.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `Record<string, unknown>` | Yes | - | Current form values. |
| `mode` | `FormMode` | Yes | - | `"create"` for a new record, `"edit"` for an existing one. |
| `table` | `string` | No | - | Glide table, in table mode only. |
| `sysId` | `string` | No | - | Record sys_id, in table mode only. |
| `reload` | `() => Promise<void>` | Yes | - | Re-fetch the record (table mode). No-op in schema mode. |

###### `FormActionConfirm`

Rich confirmation for an action (see `confirm`). Rendered in the form's `<AlertDialog>`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | No | - | Dialog heading. Defaults to `"Are you sure?"`. |
| `description` | `string` | No | - | Body text explaining the consequence. |
| `confirmLabel` | `string` | No | - | Confirm button label. Defaults to the action's `label`, else `"Confirm"`. |
| `cancelLabel` | `string` | No | - | Cancel button label. Defaults to `"Cancel"`. |
| `confirmVariant` | `ButtonVariant` | No | - | Confirm button variant. Defaults to the action's `variant`. |

###### `FormAction`

One footer action. - `submit: true` marks the form's primary submit action. It renders as a `type="submit"` button and runs the form's submit pipeline (`onSubmit` then the auto-wired default save); its `onClick` is ignored. At most one action should set this. - Every other action is a `type="button"` whose `onClick` the form awaits, tracking a per-action busy state and surfacing thrown errors.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - | Stable identifier, e.g. `"save"`, `"delete"`, `"cancel"`. |
| `label` | `string` | Yes | - | Button label. |
| `title` | `string` | No | - | Tooltip text (the button's `title` attribute). |
| `variant` | `ButtonVariant` | No | - | Button variant. Defaults to `"secondary"` (or none for the submit action). |
| `submit` | `boolean` | No | - | Marks this as the form's submit action (see type docs). |
| `confirm` | `string \| FormActionConfirm` | No | - | Require confirmation before the handler runs. The form shows an `<AlertDialog>` (not `window.confirm`); the handler runs only if the user confirms. A plain string is used as the dialog body; pass a `FormActionConfirm` for a title + custom button labels. Used for destructive actions like Delete. |
| `hidden` | `(ctx: FormActionContext) => boolean` | No | - | Hide the action for the current form context. |
| `disabled` | `(ctx: FormActionContext) => boolean` | No | - | Disable the action for the current form context. |
| `onClick` | `(ctx: FormActionContext) => void \| Promise<void>` | No | - | Handler, awaited by the form. Ignored for the submit action. |

###### `DefaultActionOptions`

Inputs for `buildDefaultActions`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `hasSubmit` | `boolean` | Yes | - | Whether a save is wired (consumer `onSubmit` or auto-wired default save). |
| `onDelete` | `(ctx: FormActionContext) => void \| Promise<void>` | No | - | Resolved delete handler, when a delete is wired. |
| `onCancel` | `() => void` | No | - | Cancel handler, when one is provided. |
| `extraActions` | `FormAction[]` | No | - | Extra actions (e.g. server-fetched platform UI Actions like Resolve) to weave in between Save and Delete. |
| `submitLabel` | `string` | Yes | - |  |
| `deleteLabel` | `string` | Yes | - |  |
| `cancelLabel` | `string` | Yes | - |  |

##### Why the provider exists

A header is a sibling or an ancestor of the form, so it can't read the form's
descendant context. And HTML's `form=` attribute only helps submit buttons — Delete
and the platform actions need JS handlers.

`NowFormProvider` solves both. Wrap the region; the form registers its live
action state into the nearest provider, and any `NowFormActions` under that provider
renders the nearest form's actions. Every instance shares one run state, so pressing
a button in one bar disables the others and shows the same errors.

An in-form bar needs no provider at all — the form provides the context to its own
descendants.

##### Building your own bar

`useFormActions()` returns the same state the bar reads, or `null` when no form is
bound yet:

```tsx
function SaveOnly() {
	const state = useFormActions();
	if (!state) return null;
	return (
		<Button type="submit" form={state.formId} disabled={state.busy}>
			{state.submitting ? "Saving…" : "Save"}
		</Button>
	);
}
```

`formId` is what associates a submit button rendered outside the `<form>` element.
`busy` covers any action in flight; `busyAction` names the non-submit one that's
running.

##### Customising the actions

The buttons come from the form, not from this component — so change them on the
form. `actions` replaces the default set entirely, and `buildDefaultActions` is
available if you'd rather extend it than start over. See
[NowForm](#nowform).

##### Accessibility

- Renders nothing when no form is bound or the form has no visible actions, so an
  empty toolbar never appears.
- The submit button carries `form={formId}`, which is what keeps it working from
  outside the `<form>`.
- In-flight labels change ("Saving…", "Working…") rather than only the styling, so
  the state change is announced.
- With two bars on screen, the same action appears twice in the tab order. Prefer
  one bar per form unless a second placement is genuinely worth it.

#### FieldWrapper

The standard label-and-layout wrapper every form widget renders inside.

```ts
import { FieldWrapper } from "@servicenow/react-components/FieldWrapper";
```

##### When to use

- Inside a custom widget, so it inherits the form's label, required marker, hint
  tooltip, and layout hooks.
- Inside a [`NowField`](#nowfield) `render` function, for the same
  reason.

You never render this in application code — it takes a `WidgetContext`, which only
exists inside a widget.

##### Basic usage

```tsx
import { isReadOnly } from "@servicenow/core-components";
import { FieldWrapper } from "@servicenow/react-components/FieldWrapper";
import { Input } from "@servicenow/react-components/Input";
import { registerWidget } from "@servicenow/react-components/registry";

// A custom widget for `type: "string"` fields marked `ui:widget: "sysid"`.
// `FieldWrapper` supplies the label, the required marker, the `data-field`
// hook, and the hint tooltip, so the widget only renders its control.
registerWidget({
	tester: (_schema, ui) => (ui?.["ui:widget"] === "sysid" ? 10 : 0),
	widget: (ctx) => (
		<FieldWrapper ctx={ctx} modifier="monospace">
			<Input
				value={String(ctx.value ?? "")}
				readOnly={isReadOnly(ctx)}
				invalid={!!ctx.errors?.length}
				style={{ fontFamily: "monospace" }}
				onChange={(event) => ctx.setValue(event.target.value)}
			/>
		</FieldWrapper>
	),
});

export default function Example() {
	// Widgets are registered at module scope; this file exists to be typechecked
	// alongside the docs, so the component itself has nothing to render.
	return null;
}
```

##### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ctx` | `WidgetContext` | Yes | - |  |
| `modifier` | `string` | No | - | Optional modifier appended as `ds-form__field--{modifier}`. |
| `showLabel` | `boolean` | No | - | Some widgets (boolean, radio) own their own labels — pass `false` to skip. |
| `labelTag` | `'label' \| 'legend'` | No | - | Custom <label> element (e.g. radio uses <legend>). |
| `children` | `React.ReactNode` | Yes | - |  |

##### Types

_`FieldWrapper` exports no additional types._

##### What it renders

```html
<div class="ds-form__field" data-field="assigned_to">
	<label class="ds-form__label">Assigned to</label>
	<!-- your control -->
</div>
```

Plus:

- A required marker (`*` and the `--required` class) — but only when the field is
  actually fillable. A read-only, disabled, or display-mode field drops it, since
  asking for a value the user can't enter is misleading.
- The field's hint as a **tooltip** on the label + control, not as inline subtext.
  That matches the platform form. No hint, no tooltip, no wrapper.
- Any non-`ui:` keys from the field's UI options spread onto the `<div>` as HTML
  attributes, with `class`/`className` merged into the wrapper's class.

##### Widgets that own their labels

A boolean or radio widget renders its own label — the checkbox's label sits beside
the box, and a radio group needs a `<legend>` rather than a `<label>`. Two props
cover that:

```tsx
{/* The Checkbox supplies its own label text. */}
<FieldWrapper ctx={ctx} showLabel={false}>
	<Checkbox label={labelOf(ctx)} … />
</FieldWrapper>

{/* A radio group's label is a legend. */}
<FieldWrapper ctx={ctx} labelTag="legend">
	<RadioGroup …>…</RadioGroup>
</FieldWrapper>
```

`modifier` appends `ds-form__field--{modifier}` for a layout variant.

##### Also exported

`withHintTooltip(hint, element)` wraps an element in the hint tooltip and returns it
unchanged when there's no hint. It's what `FieldWrapper` uses internally, exported
for the widgets that render their own wrapper and still want the tooltip.

`extraHtmlAttrs(ui)` splits a field's UI options into `{ extraClass, attrs }` — the
same pass `FieldWrapper` does before spreading them.

##### Accessibility

- The `<label>` is not wired to your control with `htmlFor` — the wrapper can't know
  which descendant is the control. If the control isn't self-labelling, give it
  `aria-label` or point `aria-labelledby` at the label yourself.
- The hint is a tooltip, so it doesn't reach touch users and is easy to miss.
  Anything a user must read to fill the field in correctly belongs in the label or
  in a validation message, not the hint.
- It renders a `<div>`, not a `<fieldset>`. For a group of controls, use
  `labelTag="legend"` *and* wrap the group in your own `<fieldset>` — a bare
  `<legend>` outside a fieldset carries no grouping semantics.
- Reflect `ctx.errors` on your control (`invalid={!!ctx.errors?.length}`). The
  wrapper doesn't render the messages; the form does.

### Form controls

#### Checkbox

A box the user ticks, with an optional built-in label.

```ts
import { Checkbox } from "@servicenow/react-components/Checkbox";
```

##### When to use

- For an independent on/off choice that takes effect on save.
- For a set of non-exclusive options.
- For the "select all" control above a list, using the indeterminate state.

Use a [Switch](#switch) when the change takes effect immediately, and a
[RadioGroup](#radiogroup) when the options are mutually exclusive.

##### Basic usage

```tsx
import { Checkbox } from "@servicenow/react-components/Checkbox";
import { useState } from "react";

export default function Example() {
	const [notify, setNotify] = useState(true);

	return (
		<div style={{ display: "grid", gap: 8 }}>
			{/* `label` renders the <label> and wires it to the box for you. */}
			<Checkbox
				label="Notify the caller on update"
				checked={notify}
				onCheckedChange={(next) => setNotify(next === true)}
			/>

			<Checkbox label="Include closed records" defaultChecked />

			{/* A parent of a partially-selected set. */}
			<Checkbox label="All assignment groups" checked="indeterminate" />

			<Checkbox label="Locked by policy" disabled />
		</div>
	);
}
```

##### Props

Also accepts every prop of the Radix `Checkbox.Root` primitive (from `@radix-ui/react-checkbox`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `React.ReactNode` | No | - | Text rendered in a `<label>` wired to the box, so clicking it toggles. Omit to render the bare box and supply your own label. |

##### Types

_`Checkbox` exports no additional types._

##### Three states

`checked` accepts `true`, `false`, or `"indeterminate"`, and the indicator
switches from a check to a dash. `onCheckedChange` therefore hands you
`boolean | "indeterminate"`, which is why the examples narrow it:

```tsx
<Checkbox
	checked={value}
	onCheckedChange={(next) => setValue(next === true)}
/>
```

Indeterminate is a display state only — clicking always goes to checked. Own the
tri-state logic yourself:

```tsx
const all = rows.every((r) => r.selected);
const some = rows.some((r) => r.selected);

<Checkbox
	label="Select all"
	checked={all ? true : some ? "indeterminate" : false}
	onCheckedChange={(next) => selectAll(next === true)}
/>;
```

##### Labels

Passing `label` wraps the box and the text in a `<label>` and generates a
matching `id`, so clicking the text toggles the box. Omit `label` when the text
lives elsewhere — then wire it up yourself:

```tsx
<Checkbox id="notify" aria-labelledby="notify-label" />
<span id="notify-label">Notify the caller</span>
```

##### Accessibility

- Every checkbox needs a name: `label`, or `aria-label` / `aria-labelledby` on the
  bare control. A styled box with no label announces as "checkbox" alone.
- The control renders as a `<button role="checkbox">`, not an `<input>`. It
  submits nothing with a native form post — read the value from state, which is
  what [NowForm](#nowform) does.
- A group of related checkboxes belongs in a `<fieldset>` with a `<legend>` so the
  group's purpose is announced once instead of implied per box.

#### Input

A single-line text field, plus the `Field` wrapper that gives it a label, hint,
and error.

```ts
import { Field, Input } from "@servicenow/react-components/Input";
```

##### When to use

- `Input` for any single-line value — text, email, url, number, date.
- `Field` around any control that needs a label, hint, or validation message.
  It's not Input-specific: [Select](#select), [Textarea](#textarea), and
  [Typeahead](#typeahead) all use it in their examples.

Inside a [NowForm](#nowform) you don't reach for either — the
form's widgets render them for you. Use these directly for hand-built forms and
for custom widgets.

##### Basic usage

```tsx
import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import { Field, Input } from "@servicenow/react-components/Input";
import { useState } from "react";

export default function Example() {
	const [email, setEmail] = useState("");
	const invalid = email !== "" && !email.includes("@");

	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			{/* `Field` owns the label, hint, and error; `Input` owns the control. */}
			<Field
				label="Short description"
				hint="One line, no punctuation."
				htmlFor="short-description"
			>
				<Input id="short-description" placeholder="VPN drops repeatedly" />
			</Field>

			<Field
				label="Caller email"
				htmlFor="caller-email"
				error={invalid ? "Enter a valid email address." : undefined}
			>
				<Input
					id="caller-email"
					type="email"
					value={email}
					invalid={invalid}
					onChange={(event) => setEmail(event.target.value)}
				/>
			</Field>

			<Field label="Search" htmlFor="search">
				<Input
					id="search"
					leadingAffix={<MagnifyingGlassIcon />}
					placeholder="Search incidents"
				/>
			</Field>

			<Field label="Assigned to" htmlFor="assigned-to">
				<Input id="assigned-to" value="Abel Tuter" readOnly />
			</Field>
		</div>
	);
}
```

##### Props

###### `Input`

Also accepts every prop of `React.InputHTMLAttributes<HTMLInputElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `invalid` | `boolean` | No | `false` | Mark the field as failing validation — sets `aria-invalid` and the error styling. Pair with a visible message (see `Field`'s `error`). |
| `leadingAffix` | `React.ReactNode` | No | - | Icon or short text pinned inside the field's leading edge. |
| `trailingAffix` | `React.ReactNode` | No | - | Icon or short text pinned inside the field's trailing edge. |

###### `Field`

Label / hint / error scaffolding around a single form control.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `React.ReactNode` | No | - | Label text, rendered above the control. |
| `hint` | `React.ReactNode` | No | - | Help text below the control. Hidden while `error` is set. |
| `error` | `React.ReactNode` | No | - | Validation message below the control. Takes precedence over `hint`. |
| `htmlFor` | `string` | No | - | `id` of the control the label points at. |
| `children` | `React.ReactNode` | Yes | - | The control itself. |
| `className` | `string` | No | - |  |

##### Types

_`Input` exports no additional types._

##### Field and Input are separate on purpose

`Input` renders only the control, so `Field` can wrap anything:

```tsx
<Field label="State" htmlFor="state">
	<Select>…</Select>
</Field>
```

Wire `htmlFor` to the control's `id` yourself — `Field` doesn't generate ids or
inject them into children, because it can't know which descendant is the control.

##### Errors

`invalid` on the control and `error` on the field are both needed: the first sets
`aria-invalid` and the error styling, the second renders the message a sighted
user reads.

```tsx
<Field label="Caller email" htmlFor="email" error={message}>
	<Input id="email" type="email" invalid={!!message} />
</Field>
```

`hint` is hidden while `error` is set, so the two never stack.

##### Affixes

`leadingAffix` / `trailingAffix` pin content inside the field's edges and add the
padding to match. They're for a search icon or a unit — not for buttons, which
can't be reached inside the field's box:

```tsx
<Input leadingAffix={<MagnifyingGlassIcon />} placeholder="Search incidents" />
<Input trailingAffix="%" inputMode="numeric" />
```

##### Accessibility

- Every input needs a label. `Field` with `htmlFor` is the default route;
  `aria-label` is the fallback when no visible label exists.
- A placeholder is not a label. It vanishes on the first keystroke and is often
  skipped by screen readers.
- `invalid` alone sets `aria-invalid` but announces no reason. Always pair it with
  a visible message.
- `readOnly` keeps the field focusable and readable — right for a value the user
  should see but not change. `disabled` removes it from the tab order, so use it
  only for something genuinely inapplicable.

#### RadioGroup

A set of mutually exclusive options, all visible at once.

```ts
import { RadioGroup, RadioItem } from "@servicenow/react-components/RadioGroup";
```

##### When to use

- For 2–5 exclusive options where seeing them side by side helps the choice —
  impact, urgency, contact preference.

Past about five options, use [Select](#select); past a few dozen, use
[Typeahead](#typeahead). For non-exclusive options use
[Checkbox](#checkbox).

##### Basic usage

```tsx
import { RadioGroup, RadioItem } from "@servicenow/react-components/RadioGroup";
import { useState } from "react";

export default function Example() {
	const [impact, setImpact] = useState("2");

	return (
		<div style={{ display: "grid", gap: 24 }}>
			<fieldset style={{ border: 0, padding: 0 }}>
				<legend>Impact</legend>
				<RadioGroup value={impact} onValueChange={setImpact}>
					<RadioItem value="1" label="High — the whole site is affected" />
					<RadioItem value="2" label="Medium — one team is affected" />
					<RadioItem value="3" label="Low — one person is affected" />
				</RadioGroup>
			</fieldset>

			<fieldset style={{ border: 0, padding: 0 }}>
				<legend>Contact preference</legend>
				<RadioGroup defaultValue="email" orientation="horizontal">
					<RadioItem value="email" label="Email" />
					<RadioItem value="phone" label="Phone" />
					<RadioItem value="none" label="Don't contact me" disabled />
				</RadioGroup>
			</fieldset>
		</div>
	);
}
```

##### Props

###### `RadioGroup`

The group wrapper. Owns the selected `value` and the arrow-key roving focus shared by its `RadioItem` children. Defaults `orientation` to `"vertical"`, which also drives the stacked vs. inline layout.

Accepts every prop of the Radix `Radio.Root` primitive (from `@radix-ui/react-radio-group`).

###### `RadioItem`

Also accepts every prop of the Radix `Radio.Item` primitive (from `@radix-ui/react-radio-group`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `React.ReactNode` | No | - | Text rendered in a `<label>` wired to the radio, so clicking it selects. Omit to render the bare radio and supply your own label. |

##### Types

_`RadioGroup` exports no additional types._

##### Orientation

`orientation` defaults to `"vertical"` and drives both the layout and which arrow
keys move the selection. Use `"horizontal"` only for two or three short labels:

```tsx
<RadioGroup orientation="horizontal">
	<RadioItem value="email" label="Email" />
	<RadioItem value="phone" label="Phone" />
</RadioGroup>
```

##### Labels

`label` on `RadioItem` wraps the control and text in a `<label>` with a generated
id, so clicking the text selects the option. Omit it to render the bare radio and
supply your own label.

##### Accessibility

- The group needs a name of its own, and `RadioGroup` doesn't render one. Wrap it
  in a `<fieldset>` with a `<legend>`, as in the example above, or point
  `aria-labelledby` at a visible heading. Without that, each option announces with
  no idea what question it answers.
- Arrow keys move **and select** within the group — that's the platform radio
  behaviour, and Radix implements it. Tab moves past the whole group, not between
  options.
- An unselected group means the user hasn't answered. Don't pre-select a default
  to dodge validation unless that default is genuinely the right answer.
- Disable individual options rather than hiding them when the reason is
  situational — a vanishing option looks like a bug.

#### ReadOnlyValue

A resolved field value shown in the shape of an input, but not editable.

```ts
import { ReadOnlyValue } from "@servicenow/react-components/ReadOnlyValue";
```

##### When to use

- To show a field the user may look at but not change, while keeping the form's
  alignment and rhythm intact.

This is what [NowForm](#nowform) renders for a read-only field, so
you rarely reach for it directly — the cases are hand-built forms that need to
match a schema-driven one, and custom widgets that render their own read-only
state.

For a whole form of read-only fields, `displayMode="display"` on the form drops
the input chrome entirely, which reads better than a screen full of grey boxes.

##### Basic usage

```tsx
import { Field } from "@servicenow/react-components/Input";
import { ReadOnlyValue } from "@servicenow/react-components/ReadOnlyValue";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			<Field label="Number">
				<ReadOnlyValue name="number" value="INC0010023" />
			</Field>

			<Field label="Assigned to">
				<ReadOnlyValue name="assigned_to" value="Abel Tuter" />
			</Field>

			{/* A blank value renders as an em dash rather than an empty box. */}
			<Field label="Resolved by">
				<ReadOnlyValue name="resolved_by" value="" />
			</Field>
		</div>
	);
}
```

##### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | - | The resolved display string. Empty/blank renders as an em dash. |
| `name` | `string` | No | - | Field name, mirrored onto `data-field-value` for targeting. |
| `className` | `string` | No | - |  |

##### Types

_`ReadOnlyValue` exports no additional types._

##### What it renders

An [Input](#input) with `readOnly`, plus:

- `data-readonly="true"` and the `ds-form__readonly-value` class for styling.
- `data-field-value={name}`, which is the hook tests and automation target.
- An em dash (`—`) when `value` is empty or whitespace, so an empty field doesn't
  render as a blank box.

`value` is a plain string, already resolved — pass the *display* value, not a
sys_id. For a reference field that means `record.fields.assigned_to.displayValue`,
not `.value`.

##### Accessibility

- It renders no label. Wrap it in a [`Field`](#input) or your own `<label>`.
- `readOnly` (not `disabled`) means the value stays focusable, selectable, and
  copyable, and is announced normally — which is the point.
- The em dash announces as a dash, not as "empty". When the distinction matters,
  say so in the label or a hint rather than relying on the glyph.

#### Select

A dropdown for picking one value from a known list.

```ts
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
} from "@servicenow/react-components/Select";
```

##### When to use

- For a choice field with a fixed list — state, priority, assignment group.

Under about five options, [RadioGroup](#radiogroup) shows them all without a
click. Past a few dozen, or when the list comes from a table,
[Typeahead](#typeahead) is the right control — a select with 500 options is
unusable. For a menu of *actions* rather than a value, use
[DropdownMenu](#dropdownmenu).

##### Basic usage

```tsx
import { Field } from "@servicenow/react-components/Input";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
} from "@servicenow/react-components/Select";
import { useState } from "react";

export default function Example() {
	const [state, setState] = useState("2");

	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 280 }}>
			<Field label="State" htmlFor="state">
				<Select value={state} onValueChange={setState}>
					<SelectTrigger id="state">
						<SelectValue placeholder="Choose a state" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="1">New</SelectItem>
						<SelectItem value="2">In progress</SelectItem>
						<SelectItem value="3">On hold</SelectItem>
						<SelectSeparator />
						<SelectItem value="6">Resolved</SelectItem>
						<SelectItem value="7">Closed</SelectItem>
					</SelectContent>
				</Select>
			</Field>

			{/* Groups get a non-selectable heading. */}
			<Field label="Assignment group" htmlFor="assignment-group">
				<Select defaultValue="network">
					<SelectTrigger id="assignment-group">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectGroup>
							<SelectLabel>Infrastructure</SelectLabel>
							<SelectItem value="network">Network</SelectItem>
							<SelectItem value="database">Database</SelectItem>
						</SelectGroup>
						<SelectGroup>
							<SelectLabel>Support</SelectLabel>
							<SelectItem value="service-desk">Service Desk</SelectItem>
							<SelectItem value="field" disabled>
								Field Services (full)
							</SelectItem>
						</SelectGroup>
					</SelectContent>
				</Select>
			</Field>
		</div>
	);
}
```

##### Props

###### `Select`

Accepts every prop of `SelectProps` (from `@radix-ui/react-select`).

###### `SelectGroup`

Accepts every prop of `SelectGroupProps` (from `@radix-ui/react-select`).

###### `SelectValue`

Accepts every prop of `SelectValueProps` (from `@radix-ui/react-select`).

###### `SelectTrigger`

The closed-state button. Renders a `SelectValue` (the current label) plus the chevron, which this wrapper supplies — don't add your own.

Accepts every prop of the Radix `Select.Trigger` primitive (from `@radix-ui/react-select`).

###### `SelectContent`

The open listbox, portaled to `<body>`. Defaults `position` to `"popper"` and `sideOffset` to `4`; the viewport scrolls with a plain scrollbar rather than Radix's scroll buttons.

Accepts every prop of the Radix `Select.Content` primitive (from `@radix-ui/react-select`).

###### `SelectItem`

One selectable row. `value` is what the Select reports; `children` is the label shown both in the list and, once chosen, in the trigger.

Accepts every prop of the Radix `Select.Item` primitive (from `@radix-ui/react-select`).

###### `SelectLabel`

A non-selectable heading for a `SelectGroup` of items.

Accepts every prop of the Radix `Select.Label` primitive (from `@radix-ui/react-select`).

###### `SelectSeparator`

Accepts every prop of `SelectSeparatorProps` (from `@radix-ui/react-select`).

##### Types

_`Select` exports no additional types._

##### Parts

| Part | What it does |
| --- | --- |
| `Select` | Root. Owns `value` / `onValueChange`, or `defaultValue`. |
| `SelectTrigger` | The closed-state button. Appends the chevron itself. |
| `SelectValue` | Renders the selected item's label, or `placeholder` when empty. |
| `SelectContent` | The open listbox, portaled to `<body>`. |
| `SelectItem` | One option. `value` is what's reported; `children` is the label. |
| `SelectGroup` / `SelectLabel` | A titled group of items. |
| `SelectSeparator` | A rule between groups. |

##### Value and label

`SelectItem` carries both: `value` is stored, `children` is displayed. `SelectValue`
then reads the chosen item's children back into the trigger, so you don't
maintain a separate value→label map:

```tsx
<SelectTrigger><SelectValue placeholder="Choose a state" /></SelectTrigger>
<SelectContent>
	<SelectItem value="2">In progress</SelectItem>
</SelectContent>
```

An empty string is not a usable `value` — Radix reserves it for "nothing
selected", so use `placeholder` for the empty state instead of an empty-valued
item.

##### Accessibility

- The trigger needs a label. Use [`Field`](#input) with `htmlFor` pointing at
  the trigger's `id`, as the example does, or `aria-label`.
- Radix wires the combobox/listbox roles, type-ahead, arrow keys, Home/End, and
  Escape.
- The listbox is portaled to `<body>`, so it can't be clipped by an
  `overflow: hidden` ancestor. Nothing to configure.
- A disabled item stays in the list and is announced as unavailable, which is
  usually better than removing it. Removing it makes the list look wrong to
  someone who expected it.
- The viewport scrolls with a plain scrollbar rather than Radix's scroll buttons —
  a long list works, but see the guidance above about when to switch controls.

#### Slider

A draggable track for picking a number, or a range.

```ts
import { Slider } from "@servicenow/react-components/Slider";
```

##### When to use

- For an approximate value on a bounded scale, where the *relative* position
  matters more than the exact figure — a threshold, an opacity, a date range.

When the exact number matters, an [Input](#input) with `type="number"` is
faster to use and easier to get right. A slider that needs a readout beside it to
be usable is usually the wrong control.

##### Basic usage

```tsx
import { Slider } from "@servicenow/react-components/Slider";
import { useState } from "react";

export default function Example() {
	const [threshold, setThreshold] = useState([80]);
	const [range, setRange] = useState([20, 60]);

	return (
		<div style={{ display: "grid", gap: 24, maxWidth: 360 }}>
			<div>
				<label htmlFor="threshold">Alert threshold: {threshold[0]}%</label>
				<Slider
					id="threshold"
					value={threshold}
					onValueChange={setThreshold}
					max={100}
					step={5}
				/>
			</div>

			{/* Two values in the array renders a range with two thumbs. */}
			<div>
				<span>
					Age in days: {range[0]}–{range[1]}
				</span>
				<Slider value={range} onValueChange={setRange} max={90} />
			</div>
		</div>
	);
}
```

##### Props

`value` / `defaultValue` are arrays — one entry per thumb, so a two-element array renders a range slider. Falls back to `[50]` when neither is given.

Accepts every prop of the Radix `Slider.Root` primitive (from `@radix-ui/react-slider`).

##### Types

_`Slider` exports no additional types._

##### Values are arrays

`value` and `defaultValue` are arrays, one entry per thumb — which is how a range
slider is expressed. With neither set, this wrapper falls back to `[50]` so a
single thumb still renders.

```tsx
{/* One thumb. */}
<Slider value={[threshold]} onValueChange={([next]) => setThreshold(next)} />

{/* Range — two thumbs, and they can't cross. */}
<Slider value={range} onValueChange={setRange} />
```

`onValueChange` fires on every movement, so throttle any expensive work — or use
`onValueCommit`, which fires once when the user lets go:

```tsx
<Slider value={range} onValueChange={setRange} onValueCommit={applyFilter} />
```

##### Accessibility

- Each thumb gets `aria-label="Value 1"`, `"Value 2"`, … by default — placeholders
  that don't say what the value means. Override them:

  ```tsx
  <Slider value={range} aria-label="Age in days" />
  ```

  For a two-thumb range, the generated labels are what distinguish the ends, so
  name the slider on the root rather than replacing them.

- Arrow keys move by `step`, Page Up/Down by a larger jump, Home/End to the
  bounds. Set `step` to something meaningful — `step={5}` for a percentage beats
  100 arrow presses.
- Show the current value in text near the slider. A thumb position is not a value
  for someone who can't see it precisely, and it's not a value at all in a
  high-contrast or zoomed view.
- Touch targets: the thumb is small. Give the slider room in the layout rather
  than squeezing it into a dense row.

#### Switch

A toggle that takes effect immediately.

```ts
import { Switch } from "@servicenow/react-components/Switch";
```

##### When to use

- For a setting that applies the moment it's flipped — live updates, a display
  preference, a feature toggle.

Use a [Checkbox](#checkbox) when the change is part of a form and only lands
on save. That distinction is the whole reason both exist: a switch promises
immediacy, and a switch inside a form that needs saving breaks that promise.

For a two-state *button* in a toolbar (bold, italic), use
[Toggle](#toggle).

##### Basic usage

```tsx
import { Switch } from "@servicenow/react-components/Switch";
import { useState } from "react";

export default function Example() {
	const [live, setLive] = useState(true);

	return (
		<div style={{ display: "grid", gap: 8 }}>
			{/* Takes effect immediately — no Save button involved. */}
			<Switch label="Live updates" checked={live} onCheckedChange={setLive} />

			<Switch label="Group by assignment group" defaultChecked={false} />
			<Switch label="Managed by policy" defaultChecked disabled />
		</div>
	);
}
```

##### Props

Also accepts every prop of the Radix `Switch.Root` primitive (from `@radix-ui/react-switch`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `React.ReactNode` | No | - | Text rendered in a `<label>` wired to the switch, so clicking it toggles. Omit to render the bare switch and supply your own label. |

##### Types

_`Switch` exports no additional types._

##### Labels

`label` wraps the switch and text in a `<label>` with a generated id, so clicking
the text toggles it. Unlike [Checkbox](#checkbox), `onCheckedChange` hands you
a plain `boolean` — there's no indeterminate state.

```tsx
<Switch label="Live updates" checked={live} onCheckedChange={setLive} />
```

Label it for the thing being switched, not for the current state: "Live updates",
not "Turn on live updates". The switch's position already conveys on or off, and a
state-based label contradicts itself as soon as it's flipped.

##### Async changes

Because a switch implies the change is already done, an action that can fail needs
handling. Disable while in flight and revert on failure:

```tsx
<Switch
	label="Notifications"
	checked={enabled}
	disabled={saving}
	onCheckedChange={async (next) => {
		setEnabled(next);
		try {
			await save(next);
		} catch {
			setEnabled(!next); // put it back
		}
	}}
/>
```

##### Accessibility

- Every switch needs a name: `label`, or `aria-label` / `aria-labelledby`.
- It renders `<button role="switch">` with `aria-checked`, so it announces as "on"
  or "off" rather than "checked".
- Space and Enter both toggle it.
- Don't rely on the knob's position alone in a dense list. A visible label per row
  keeps it readable at a glance and under zoom.

#### Textarea

A multi-line text field.

```ts
import { Textarea } from "@servicenow/react-components/Textarea";
```

##### When to use

- For prose the user writes in sentences — a description, a work note, a
  resolution.

Use [Input](#input) for anything that fits on one line. A textarea invites a
paragraph, so giving one to a short value produces awkward input and awkward
display everywhere the value is shown later.

##### Basic usage

```tsx
import { Field } from "@servicenow/react-components/Input";
import { Textarea } from "@servicenow/react-components/Textarea";
import { useState } from "react";

const LIMIT = 400;

export default function Example() {
	const [note, setNote] = useState("");
	const tooLong = note.length > LIMIT;

	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 420 }}>
			<Field
				label="Description"
				hint="What happened, and what you expected."
				htmlFor="description"
			>
				<Textarea id="description" rows={4} />
			</Field>

			<Field
				label="Work note"
				htmlFor="work-note"
				hint={`${note.length}/${LIMIT}`}
				error={tooLong ? `Trim to ${LIMIT} characters or fewer.` : undefined}
			>
				<Textarea
					id="work-note"
					rows={3}
					value={note}
					invalid={tooLong}
					onChange={(event) => setNote(event.target.value)}
				/>
			</Field>
		</div>
	);
}
```

##### Props

Also accepts every prop of `React.TextareaHTMLAttributes<HTMLTextAreaElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `invalid` | `boolean` | No | `false` | Mark the field as failing validation — sets `aria-invalid` and the error styling. |

##### Types

_`Textarea` exports no additional types._

##### Sizing

`rows` sets the initial height and comes from the underlying `<textarea>`. It's a
starting size, not a limit — the field scrolls once the content passes it. Pick a
number that fits the *typical* entry: `rows={3}` for a work note, `rows={6}` for a
description.

Inside a [NowForm](#nowform), set it on the field marker instead:

```tsx
<NowField name="description" widget="textarea" rows={6} />
```

##### Errors and counts

Same split as [Input](#input): `invalid` on the control sets `aria-invalid` and
the error styling, `error` on the surrounding `Field` renders the message. A
character count fits naturally in `hint`, which `Field` hides while an error is
showing:

```tsx
<Field label="Work note" hint={`${note.length}/400`} error={message} htmlFor="note">
	<Textarea id="note" value={note} invalid={!!message} onChange={…} />
</Field>
```

##### Accessibility

- Label it — [`Field`](#input) with `htmlFor`, or `aria-label`.
- Don't use `maxLength` as your only limit. It silently drops keystrokes, which
  reads as a broken keyboard. Validate and explain instead, as above.
- A live character count belongs in `aria-live="polite"` at most; announcing on
  every keystroke is worse than not announcing at all. Counting down only near the
  limit is the usual compromise.
- Never disable resizing for a field meant to hold prose — being able to grow the
  box is an accessibility affordance, not a decoration.

#### Toggle

A two-state button, standalone or in a segmented group.

```ts
import {
	Toggle,
	ToggleGroup,
	ToggleGroupItem,
} from "@servicenow/react-components/Toggle";
```

##### When to use

- `Toggle` for a single pressed/unpressed control in a toolbar — bold, mute, pin.
- `ToggleGroup` for a compact set of choices shown as segments — density,
  view mode, a filter chip row.

Use a [Switch](#switch) for a labelled setting in a form or settings panel.
Toggles are toolbar controls: compact, usually icon-only, and read as buttons
rather than as fields.

A single-select `ToggleGroup` and a [RadioGroup](#radiogroup) both pick one of
several. Prefer the radio group in forms, where the options need labels and the
group needs a legend; prefer the toggle group in chrome, where space is tight and
the options are icons or one-word labels.

##### Basic usage

```tsx
import {
	FontBoldIcon,
	FontItalicIcon,
	ListBulletIcon,
} from "@radix-ui/react-icons";
import {
	Toggle,
	ToggleGroup,
	ToggleGroupItem,
} from "@servicenow/react-components/Toggle";
import { useState } from "react";

export default function Example() {
	const [bold, setBold] = useState(false);
	const [marks, setMarks] = useState<string[]>(["italic"]);
	const [density, setDensity] = useState("comfortable");

	return (
		<div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
			{/* Standalone two-state button. */}
			<Toggle pressed={bold} onPressedChange={setBold} aria-label="Bold">
				<FontBoldIcon />
			</Toggle>

			{/* Multi-select: `value` is an array. */}
			<ToggleGroup type="multiple" value={marks} onValueChange={setMarks}>
				<ToggleGroupItem value="bold" aria-label="Bold">
					<FontBoldIcon />
				</ToggleGroupItem>
				<ToggleGroupItem value="italic" aria-label="Italic">
					<FontItalicIcon />
				</ToggleGroupItem>
				<ToggleGroupItem value="list" aria-label="Bulleted list">
					<ListBulletIcon />
				</ToggleGroupItem>
			</ToggleGroup>

			{/* Single-select: `value` is a string, like a radio group. */}
			<ToggleGroup type="single" value={density} onValueChange={setDensity}>
				<ToggleGroupItem value="compact">Compact</ToggleGroupItem>
				<ToggleGroupItem value="comfortable">Comfortable</ToggleGroupItem>
			</ToggleGroup>
		</div>
	);
}
```

##### Props

###### `Toggle`

A standalone two-state button (bold, mute, …). Controlled via `pressed` / `onPressedChange`. For one-of-many or multi-select sets use `ToggleGroup` instead.

Accepts every prop of the Radix `Toggle.Root` primitive (from `@radix-ui/react-toggle`).

###### `ToggleGroup`

A segmented set of `ToggleGroupItem`s. `type="single"` behaves like a radio group (`value` is a string); `type="multiple"` allows any combination (`value` is a string array).

Accepts every prop of the Radix `ToggleGroup.Root` primitive (from `@radix-ui/react-toggle-group`).

###### `ToggleGroupItem`

One segment of a `ToggleGroup`, identified by its `value`.

Accepts every prop of the Radix `ToggleGroup.Item` primitive (from `@radix-ui/react-toggle-group`).

##### Types

_`Toggle` exports no additional types._

##### `type` changes the value shape

`ToggleGroup` requires `type`, and it decides how `value` is typed:

```tsx
{/* One at a time — `value` is a string. */}
<ToggleGroup type="single" value={density} onValueChange={setDensity}>

{/* Any combination — `value` is a string array. */}
<ToggleGroup type="multiple" value={marks} onValueChange={setMarks}>
```

With `type="single"`, deselecting gives you an empty string, so guard before
storing it:

```tsx
onValueChange={(next) => next && setDensity(next)}
```

##### Accessibility

- `Toggle` renders `<button aria-pressed>`, and its state is announced as
  "pressed" / "not pressed".
- An icon-only toggle needs `aria-label` on every item — an unlabelled icon
  button announces as "button".
- A `ToggleGroup` has no name of its own. Give it `aria-label` so its purpose is
  announced before the segments:

  ```tsx
  <ToggleGroup type="single" aria-label="Row density" …>
  ```

- Arrow keys move between items in a group; Tab moves past the whole group.
- Pressed state is conveyed by colour and by `aria-pressed`. In a high-contrast
  view the colour difference can be subtle, so avoid groups where every option is
  an icon with no persistent indication of which is active.

#### Typeahead

A single-select combobox: type to search, pick from an async list.

```ts
import {
	Typeahead,
	type TypeaheadOption,
} from "@servicenow/react-components/Typeahead";
```

##### When to use

- For a reference field — pick a user, a CI, a group — where the list is too large
  to enumerate.
- For any choice whose options come from a server query rather than a fixed set.

Use [Select](#select) when the options are known and few. The dividing line is
whether the list can be fetched up front: if it can, Select is simpler for
everyone.

##### Basic usage

```tsx
import { Field } from "@servicenow/react-components/Input";
import {
	Typeahead,
	type TypeaheadOption,
} from "@servicenow/react-components/Typeahead";
import { useCallback, useEffect, useRef, useState } from "react";

type User = TypeaheadOption & { department: string };

/** Stand-in for a real fetch. */
async function searchUsers(query: string): Promise<User[]> {
	const all: User[] = [
		{ value: "8f2c", label: "Abel Tuter", department: "Network" },
		{ value: "9a1d", label: "Beth Anglin", department: "Service Desk" },
		{ value: "b3e7", label: "Charlie Whitherspoon", department: "Field" },
	];
	const q = query.trim().toLowerCase();
	return q === "" ? [] : all.filter((u) => u.label.toLowerCase().includes(q));
}

export default function Example() {
	const [selected, setSelected] = useState<User | null>(null);
	const [options, setOptions] = useState<User[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Typeahead fires `onSearch` on every keystroke — debouncing is the
	// caller's job, as is discarding a stale response.
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const request = useRef(0);

	const onSearch = useCallback((query: string) => {
		clearTimeout(timer.current);
		timer.current = setTimeout(async () => {
			const id = ++request.current;
			setLoading(true);
			setError(null);
			try {
				const results = await searchUsers(query);
				if (id === request.current) setOptions(results);
			} catch (e) {
				if (id === request.current) setError((e as Error).message);
			} finally {
				if (id === request.current) setLoading(false);
			}
		}, 250);
	}, []);

	useEffect(() => () => clearTimeout(timer.current), []);

	return (
		<Field label="Assigned to" htmlFor="assigned-to">
			<Typeahead<User>
				id="assigned-to"
				name="assigned_to"
				valueLabel={selected?.label ?? ""}
				selectedValue={selected?.value}
				options={options}
				loading={loading}
				error={error}
				onSearch={onSearch}
				onSelect={setSelected}
				onClear={() => setSelected(null)}
				renderOption={(user) => (
					<span>
						{user.label} <small>— {user.department}</small>
					</span>
				)}
			/>
		</Field>
	);
}
```

##### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `valueLabel` | `string` | No | `""` | Current selection's display label, shown when the user isn't typing. |
| `selectedValue` | `string` | No | - | Currently-selected option value — marked with a check in the list. |
| `options` | `T[]` | Yes | - | Options to show. Map your data to `{ value, label }` (extra fields OK). |
| `onSearch` | `(query: string) => void` | Yes | - | Fired (with debouncing left to the caller) as the query changes. |
| `onSelect` | `(option: T) => void` | Yes | - | Fired when an option is chosen. |
| `onClear` | `() => void` | No | - | Fired when the field is cleared. Omit to hide the clear affordance. |
| `loading` | `boolean` | No | `false` | A fetch is in flight — the list shows a "Searching…" row. |
| `error` | `string` | No | `null` | Message from a failed fetch, shown in place of the options. |
| `placeholder` | `string` | No | `"Search…"` | Placeholder for the search input. |
| `disabled` | `boolean` | No | - | Disable the field. |
| `required` | `boolean` | No | - | Mark the field as required (`aria-required`). |
| `invalid` | `boolean` | No | - | Mark the field as failing validation (`aria-invalid`). |
| `promptMessage` | `React.ReactNode` | No | `"Type to search…"` | Shown while the query is empty. |
| `emptyMessage` | `React.ReactNode` | No | `"No matches"` | Shown when a non-empty query yields no options. |
| `renderOption` | `(option: T) => React.ReactNode` | No | - | Custom option row content. Defaults to `option.label`. |
| `maxVisibleOptions` | `number` | No | `10` | Max option rows shown before the list scrolls. |
| `id` | `string` | No | - | `id` of the input. Generated when omitted. |
| `name` | `string` | No | - | `name` of the input, for form submission. |
| `className` | `string` | No | - | Extra class on the field root. |
| `aria-label` | `string` | No | - | Accessible name for the input, when no visible `<label>` points at it. |

##### Types

###### `TypeaheadOption`

Typeahead — a single-select combobox: a text input that surfaces an asynchronous list of options as the user types, with keyboard navigation. It owns the interaction state (open / highlighted option / whether the user has started typing) and the display swap between the current selection's label and the live search text. Data is the caller's job: feed `options` (plus `loading` / `error`) and react to `onSearch` to fetch them. Built from the design-system primitives — `ds-input` for the field, and a popover surface + rows that mirror the Select component (so the two pickers look identical in both default and DaisyUI modes) — rather than Radix Popover, whose focus-trapping fights the combobox model (focus must stay in the input while the list is open).

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | - | Stored value (e.g. a record sys_id). |
| `label` | `string` | Yes | - | Display label. |

##### What it owns, and what you own

The component owns the interaction: whether the list is open, which row is
highlighted, and the swap between the selection's label and the live search text.

Everything about data is yours. `onSearch` fires on **every keystroke**, with no
debouncing, and the component doesn't track requests — so you must debounce and
discard stale responses yourself. The example above shows the shape: a timer for
the debounce, a request counter so a slow earlier response can't overwrite a newer
one.

For a Glide reference field, don't write that by hand — use
[`useReferenceLookup`](#usereferencelookup), which does the debouncing,
cancellation, and reference-qualifier evaluation:

```tsx
const { setSearch, options, loading, error } = useReferenceLookup({
	table,
	field: ctx.name,
	sysId,
	schema: ctx.schema,
	formData,
});

<Typeahead
	valueLabel={ctx.displayValue ?? ""}
	selectedValue={String(ctx.value ?? "")}
	options={options}
	loading={loading}
	error={error}
	onSearch={setSearch}
	onSelect={(option) => ctx.setValue(option.value)}
/>;
```

##### Value vs. label

The field stores a value (a sys_id) and displays a label. Both are props, and both
come from you:

- `selectedValue` — the stored value. Marks its row with a check.
- `valueLabel` — the label to show when the user isn't typing.

Neither is derived from `options`, because the selected record usually isn't in the
current search results.

##### Extra fields on an option

`TypeaheadProps` is generic over the option type, so options can carry more than
`{ value, label }` and `renderOption` can use it:

```tsx
type User = TypeaheadOption & { department: string };

<Typeahead<User>
	options={users}
	renderOption={(user) => (
		<span>
			{user.label} <small>— {user.department}</small>
		</span>
	)}
	onSelect={(user) => console.log(user.department)}
/>;
```

##### Accessibility

- The input is `role="combobox"` with `aria-expanded`, `aria-controls`, and
  `aria-activedescendant`, and the panel is `role="listbox"` — so arrow keys,
  Enter, and Escape work as expected.
- It needs a name: [`Field`](#input) with `htmlFor` pointing at `id`, or
  `aria-label`.
- `promptMessage` and `emptyMessage` are the two states people forget. The
  defaults ("Type to search…" / "No matches") are deliberately different, because
  "no matches" for an empty query is misleading.
- `loading` renders a "Searching…" row inside the listbox, so the wait is
  announced rather than shown as an empty list.
- The panel is portaled to `<body>` and positioned from measured geometry —
  flipping above when there's no room below and capping its height — so it can't be
  clipped or pushed off-screen inside a scrolling form.

### Overlays

#### AlertDialog

A modal that interrupts to confirm something consequential.

```ts
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@servicenow/react-components/AlertDialog";
```

##### When to use

- To confirm a destructive or irreversible action — delete, discard, overwrite.
- To make the user acknowledge a consequence before it happens.

Use [Dialog](#dialog) for anything else. The difference is deliberate: an
alert dialog can't be dismissed by clicking the overlay and has no close button,
so the user has to choose. That's right for "delete this record?" and wrong for
"add a work note".

If you're confirming a [NowForm](#nowform) action, you don't need
this component — set `confirm` on the action and the form renders the dialog for
you.

##### Basic usage

```tsx
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@servicenow/react-components/AlertDialog";
import { Button } from "@servicenow/react-components/Button";

export default function Example() {
	return (
		<AlertDialog>
			<AlertDialogTrigger asChild>
				<Button variant="danger">Delete incident</Button>
			</AlertDialogTrigger>

			<AlertDialogContent>
				<AlertDialogTitle>Delete this record?</AlertDialogTitle>
				<AlertDialogDescription>
					INC0010023 and its work notes will be removed. This can't be undone.
				</AlertDialogDescription>
				<AlertDialogFooter>
					<AlertDialogCancel asChild>
						<Button variant="secondary">Keep it</Button>
					</AlertDialogCancel>
					<AlertDialogAction asChild>
						<Button variant="danger" onClick={() => console.log("deleted")}>
							Delete
						</Button>
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
```

##### Props

###### `AlertDialog`

Accepts every prop of `AlertDialogProps` (from `@radix-ui/react-alert-dialog`).

###### `AlertDialogTrigger`

Accepts every prop of `AlertDialogTriggerProps` (from `@radix-ui/react-alert-dialog`).

###### `AlertDialogAction`

Accepts every prop of `AlertDialogActionProps` (from `@radix-ui/react-alert-dialog`).

###### `AlertDialogCancel`

Accepts every prop of `AlertDialogCancelProps` (from `@radix-ui/react-alert-dialog`).

###### `AlertDialogContent`

The dialog panel, portaled over a modal overlay. Unlike `DialogContent` it has no close button and cannot be dismissed by clicking the overlay — the user must pick `AlertDialogAction` or `AlertDialogCancel`.

Accepts every prop of the Radix `AlertDialog.Content` primitive (from `@radix-ui/react-alert-dialog`).

###### `AlertDialogTitle`

Accepts every prop of `AlertDialogTitleProps` (from `@radix-ui/react-alert-dialog`).

###### `AlertDialogDescription`

Accepts every prop of `AlertDialogDescriptionProps` (from `@radix-ui/react-alert-dialog`).

###### `AlertDialogFooter`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

##### Types

_`AlertDialog` exports no additional types._

##### Parts

| Part | What it does |
| --- | --- |
| `AlertDialog` | Root. Owns `open` / `onOpenChange`, or works uncontrolled with a trigger. |
| `AlertDialogTrigger` | Opens the dialog. Use `asChild` to keep your own button. |
| `AlertDialogContent` | The panel, portaled over a modal overlay. |
| `AlertDialogTitle` | Required — names the dialog for assistive technology. |
| `AlertDialogDescription` | The consequence, in plain words. |
| `AlertDialogFooter` | Right-aligned row for the two actions. |
| `AlertDialogAction` | Confirms and closes. Wrap your button with `asChild`. |
| `AlertDialogCancel` | Dismisses and closes. Receives focus when the dialog opens. |

##### Controlling it

Without a trigger, drive `open` yourself — the usual shape when the dialog is
opened by a row action or a keyboard shortcut:

```tsx
const [target, setTarget] = useState<string | null>(null);

<AlertDialog open={target !== null} onOpenChange={(open) => !open && setTarget(null)}>
	<AlertDialogContent>…</AlertDialogContent>
</AlertDialog>;
```

##### Accessibility

- `AlertDialogTitle` is not optional. Radix points `aria-labelledby` at it; with
  no title the dialog announces as an unnamed group.
- `AlertDialogCancel` takes initial focus, so Enter is the safe answer and Escape
  cancels. Don't move initial focus onto the destructive action.
- Write labels as verbs — "Delete", "Discard changes" — not "OK". "OK" tells a
  screen-reader user nothing about what they just agreed to.
- Focus returns to the trigger on close, so keep the trigger mounted; unmounting
  the row that opened the dialog drops focus to the document body.

#### ContextMenu

A menu opened by right-click (or long-press) on a target region.

```ts
import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuRadioGroup,
	ContextMenuRadioItem,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
} from "@servicenow/react-components/ContextMenu";
```

##### When to use

- To offer shortcuts on a list row or a canvas item, as an accelerator.

Never as the only route to an action. Right-click is undiscoverable, unavailable
on touch beyond long-press, and awkward from the keyboard. Everything here should
also be reachable from a visible [DropdownMenu](#dropdownmenu) or toolbar.

The API mirrors [DropdownMenu](#dropdownmenu) part for part; the difference is
only what opens it and where it appears (at the pointer, not anchored to a
trigger).

##### Basic usage

```tsx
import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
} from "@servicenow/react-components/ContextMenu";

export default function Example() {
	return (
		<ContextMenu>
			<ContextMenuTrigger asChild>
				<div
					style={{
						padding: 24,
						border: "1px dashed var(--ds-color-border, #ccc)",
						borderRadius: 6,
					}}
				>
					Right-click this row
				</div>
			</ContextMenuTrigger>

			<ContextMenuContent>
				<ContextMenuLabel>INC0010023</ContextMenuLabel>
				<ContextMenuItem shortcut="⌘O">Open record</ContextMenuItem>
				<ContextMenuItem shortcut="⌘C">Copy sys_id</ContextMenuItem>

				<ContextMenuSub>
					<ContextMenuSubTrigger>Assign to</ContextMenuSubTrigger>
					<ContextMenuSubContent>
						<ContextMenuItem>Network</ContextMenuItem>
						<ContextMenuItem>Service Desk</ContextMenuItem>
					</ContextMenuSubContent>
				</ContextMenuSub>

				<ContextMenuSeparator />
				<ContextMenuCheckboxItem checked>Watch record</ContextMenuCheckboxItem>
				<ContextMenuSeparator />
				<ContextMenuItem variant="danger">Delete</ContextMenuItem>
			</ContextMenuContent>
		</ContextMenu>
	);
}
```

##### Props

###### `ContextMenu`

Accepts every prop of `ContextMenuProps` (from `@radix-ui/react-context-menu`).

###### `ContextMenuTrigger`

Accepts every prop of `ContextMenuTriggerProps` (from `@radix-ui/react-context-menu`).

###### `ContextMenuGroup`

Accepts every prop of `ContextMenuGroupProps` (from `@radix-ui/react-context-menu`).

###### `ContextMenuSub`

Accepts every prop of `ContextMenuSubProps` (from `@radix-ui/react-context-menu`).

###### `ContextMenuRadioGroup`

Accepts every prop of `ContextMenuRadioGroupProps` (from `@radix-ui/react-context-menu`).

###### `ContextMenuContent`

Accepts every prop of `ContextMenuContentProps` (from `@radix-ui/react-context-menu`).

###### `ContextMenuItem`

Also accepts every prop of the Radix `Context.Item` primitive (from `@radix-ui/react-context-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `shortcut` | `React.ReactNode` | No | - | Keyboard hint shown right-aligned in the row (e.g. `⌘C`). Display only — binding the key is up to you. |
| `variant` | `'danger' \| 'default'` | No | `"default"` | `"danger"` styles the row as destructive. |

###### `ContextMenuCheckboxItem`

Accepts every prop of `ContextMenuCheckboxItemProps` (from `@radix-ui/react-context-menu`).

###### `ContextMenuRadioItem`

Accepts every prop of `ContextMenuRadioItemProps` (from `@radix-ui/react-context-menu`).

###### `ContextMenuLabel`

Accepts every prop of `ContextMenuLabelProps` (from `@radix-ui/react-context-menu`).

###### `ContextMenuSeparator`

Accepts every prop of `ContextMenuSeparatorProps` (from `@radix-ui/react-context-menu`).

###### `ContextMenuSubTrigger`

Accepts every prop of `ContextMenuSubTriggerProps` (from `@radix-ui/react-context-menu`).

###### `ContextMenuSubContent`

Accepts every prop of `ContextMenuSubContentProps` (from `@radix-ui/react-context-menu`).

##### Types

_`ContextMenu` exports no additional types._

##### Parts

| Part | What it does |
| --- | --- |
| `ContextMenu` | Root. Owns open state. |
| `ContextMenuTrigger` | The region that responds to right-click. Use `asChild`. |
| `ContextMenuContent` | The menu surface, portaled to `<body>`. |
| `ContextMenuLabel` | A non-selectable heading. |
| `ContextMenuItem` | A command row. Supports `shortcut` and `variant="danger"`. |
| `ContextMenuCheckboxItem` | A row with a checkmark. |
| `ContextMenuRadioGroup` / `ContextMenuRadioItem` | One-of-many rows. |
| `ContextMenuSub` / `ContextMenuSubTrigger` / `ContextMenuSubContent` | A nested submenu. |
| `ContextMenuSeparator` | A rule between groups. |
| `ContextMenuGroup` | Groups items without a visible heading. |

##### Accessibility

- Provide the same actions elsewhere. Assume some users will never find this menu.
- `shortcut` is display text only. It renders the hint; binding the key is yours.
- `ContextMenuTrigger` needs a focusable target if you want keyboard users to
  reach the menu at all (the Menu key / Shift-F10 opens it on a focused element),
  so give the trigger element `tabIndex={0}` when it isn't already interactive.
- Items are `<div role="menuitem">` rather than buttons, so type-ahead and arrow
  keys work but the item won't submit a form. Do the work in `onSelect`.

#### Dialog

A modal panel over the page, for a focused task.

```ts
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
	DialogTrigger,
} from "@servicenow/react-components/Dialog";
```

##### When to use

- For a short task that shouldn't lose the user's place — add a work note,
  reassign, pick a template.
- For detail that would swamp the page inline.

Use [AlertDialog](#alertdialog) to confirm something destructive; that one
can't be dismissed by accident. Use a [Popover](#popover) for a small,
non-modal editor attached to a control.

A dialog blocks the page. If the task involves more than a handful of fields, a
route is kinder than a modal.

##### Basic usage

```tsx
import { Button } from "@servicenow/react-components/Button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
	DialogTrigger,
} from "@servicenow/react-components/Dialog";
import { Field, Input } from "@servicenow/react-components/Input";

export default function Example() {
	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button>Add work note</Button>
			</DialogTrigger>

			<DialogContent>
				<DialogTitle>Add work note</DialogTitle>
				<DialogDescription>
					Visible to fulfillers, not to the caller.
				</DialogDescription>

				<Field label="Note" htmlFor="note">
					<Input id="note" placeholder="What changed?" />
				</Field>

				<DialogFooter>
					<DialogClose asChild>
						<Button variant="secondary">Cancel</Button>
					</DialogClose>
					<DialogClose asChild>
						<Button>Add</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
```

##### Props

###### `Dialog`

Accepts every prop of `DialogProps` (from `@radix-ui/react-dialog`).

###### `DialogTrigger`

Accepts every prop of `DialogTriggerProps` (from `@radix-ui/react-dialog`).

###### `DialogClose`

Accepts every prop of `DialogCloseProps` (from `@radix-ui/react-dialog`).

###### `DialogContent`

Also accepts every prop of the Radix `Dialog.Content` primitive (from `@radix-ui/react-dialog`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `showCloseButton` | `boolean` | No | `true` | Render the built-in "✕" close button in the corner. Turn off only when the dialog offers another way out — Escape and the overlay click still work. |

###### `DialogTitle`

Accepts every prop of `DialogTitleProps` (from `@radix-ui/react-dialog`).

###### `DialogDescription`

Accepts every prop of `DialogDescriptionProps` (from `@radix-ui/react-dialog`).

###### `DialogFooter`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

##### Types

_`Dialog` exports no additional types._

##### Parts

| Part | What it does |
| --- | --- |
| `Dialog` | Root. Owns `open` / `onOpenChange`, or works uncontrolled with a trigger. |
| `DialogTrigger` | Opens it. Use `asChild` to keep your own button. |
| `DialogContent` | The panel, portaled over a modal overlay. Adds the ✕ close button. |
| `DialogTitle` | Required — names the dialog for assistive technology. |
| `DialogDescription` | Optional supporting line. |
| `DialogFooter` | Right-aligned action row. |
| `DialogClose` | Closes it. Wrap your button with `asChild`. |

##### Controlling it

Drive `open` yourself when something other than a trigger opens the dialog:

```tsx
const [open, setOpen] = useState(false);

<Dialog open={open} onOpenChange={setOpen}>
	<DialogContent>…</DialogContent>
</Dialog>;
```

`onOpenChange` fires for every close path — the ✕, Escape, a click on the
overlay, and `DialogClose` — so unsaved-changes checks belong there rather than on
individual buttons.

##### Keeping the close button

`showCloseButton` defaults to `true`. Turn it off only when the dialog offers
another obvious way out; Escape and the overlay click keep working either way, so
this is about the visible affordance, not about trapping the user.

```tsx
<DialogContent showCloseButton={false}>…</DialogContent>
```

##### Accessibility

- `DialogTitle` is not optional — it's what `aria-labelledby` points at.
- Focus moves into the panel on open, is trapped while open, and returns to the
  trigger on close. Keep the trigger mounted so focus has somewhere to land.
- The panel is portaled to `<body>`, so it can't be clipped by an
  `overflow: hidden` ancestor. That also means it escapes any ancestor with
  `aria-hidden` — don't rely on DOM position for hiding.
- Long content should scroll inside the panel, not the page. Give `DialogContent`
  a `maxHeight` and put a [ScrollArea](#scrollarea) around the body.

#### DropdownMenu

A menu of commands anchored to a button.

```ts
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@servicenow/react-components/DropdownMenu";
```

##### When to use

- For an overflow ("…") menu of record or row actions.
- For view options — density, grouping, which columns show.

This is a menu of **actions**, not a form control. To pick a value that gets
saved, use [Select](#select): it's labelled as a field, participates in
validation, and announces itself as a combobox rather than a menu.

##### Basic usage

```tsx
import { DotsHorizontalIcon } from "@radix-ui/react-icons";
import { Button } from "@servicenow/react-components/Button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@servicenow/react-components/DropdownMenu";
import { useState } from "react";

export default function Example() {
	const [density, setDensity] = useState("comfortable");
	const [showClosed, setShowClosed] = useState(false);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="ghost" iconOnly aria-label="Record actions">
					<DotsHorizontalIcon />
				</Button>
			</DropdownMenuTrigger>

			<DropdownMenuContent align="end">
				<DropdownMenuItem shortcut="⌘S">Save</DropdownMenuItem>
				<DropdownMenuItem shortcut="⌘D">Duplicate</DropdownMenuItem>

				<DropdownMenuSeparator />
				<DropdownMenuLabel>Row density</DropdownMenuLabel>
				<DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
					<DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
					<DropdownMenuRadioItem value="comfortable">
						Comfortable
					</DropdownMenuRadioItem>
				</DropdownMenuRadioGroup>

				<DropdownMenuSeparator />
				<DropdownMenuCheckboxItem
					checked={showClosed}
					onCheckedChange={(next) => setShowClosed(next === true)}
				>
					Show closed
				</DropdownMenuCheckboxItem>

				<DropdownMenuSeparator />
				<DropdownMenuItem variant="danger">Delete</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
```

##### Props

###### `DropdownMenu`

Accepts every prop of `DropdownMenuProps` (from `@radix-ui/react-dropdown-menu`).

###### `DropdownMenuTrigger`

Accepts every prop of `DropdownMenuTriggerProps` (from `@radix-ui/react-dropdown-menu`).

###### `DropdownMenuGroup`

Accepts every prop of `DropdownMenuGroupProps` (from `@radix-ui/react-dropdown-menu`).

###### `DropdownMenuSub`

Accepts every prop of `DropdownMenuSubProps` (from `@radix-ui/react-dropdown-menu`).

###### `DropdownMenuRadioGroup`

Accepts every prop of `DropdownMenuRadioGroupProps` (from `@radix-ui/react-dropdown-menu`).

###### `DropdownMenuContent`

The menu surface, portaled to `<body>` so it can't be clipped by an `overflow: hidden` ancestor. Defaults `sideOffset` to `6`.

Accepts every prop of the Radix `Dropdown.Content` primitive (from `@radix-ui/react-dropdown-menu`).

###### `DropdownMenuItem`

Also accepts every prop of the Radix `Dropdown.Item` primitive (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `shortcut` | `React.ReactNode` | No | - | Keyboard hint shown right-aligned in the row (e.g. `⌘K`). Display only — binding the key is up to you. |
| `variant` | `'danger' \| 'default'` | No | `"default"` | `"danger"` styles the row as destructive. |

###### `DropdownMenuCheckboxItem`

A menu row with a checkmark indicator. Controlled via `checked`/`onCheckedChange`.

Accepts every prop of the Radix `Dropdown.CheckboxItem` primitive (from `@radix-ui/react-dropdown-menu`).

###### `DropdownMenuRadioItem`

A menu row with a dot indicator, for one-of-many choices. Must be nested in a `DropdownMenuRadioGroup`, which owns the selected `value`.

Accepts every prop of the Radix `Dropdown.RadioItem` primitive (from `@radix-ui/react-dropdown-menu`).

###### `DropdownMenuLabel`

Accepts every prop of `DropdownMenuLabelProps` (from `@radix-ui/react-dropdown-menu`).

###### `DropdownMenuSeparator`

Accepts every prop of `DropdownMenuSeparatorProps` (from `@radix-ui/react-dropdown-menu`).

###### `DropdownMenuSubTrigger`

Accepts every prop of `DropdownMenuSubTriggerProps` (from `@radix-ui/react-dropdown-menu`).

###### `DropdownMenuSubContent`

Accepts every prop of `DropdownMenuSubContentProps` (from `@radix-ui/react-dropdown-menu`).

##### Types

_`DropdownMenu` exports no additional types._

##### Parts

| Part | What it does |
| --- | --- |
| `DropdownMenu` | Root. Owns `open` / `onOpenChange`. |
| `DropdownMenuTrigger` | The button. Use `asChild` to keep your own. |
| `DropdownMenuContent` | The surface, portaled to `<body>`. Accepts `side` / `align`. |
| `DropdownMenuLabel` | A non-selectable heading. |
| `DropdownMenuItem` | A command row. Supports `shortcut` and `variant="danger"`. |
| `DropdownMenuCheckboxItem` | A row with a checkmark, for independent toggles. |
| `DropdownMenuRadioGroup` / `DropdownMenuRadioItem` | One-of-many rows. |
| `DropdownMenuSub` / `DropdownMenuSubTrigger` / `DropdownMenuSubContent` | A nested submenu. |
| `DropdownMenuSeparator` | A rule between groups. |
| `DropdownMenuGroup` | Groups items without a visible heading. |

##### Placement

`DropdownMenuContent` defaults `sideOffset` to `6`; `side` and `align` come from
Radix and collision-flip automatically. For a right-aligned overflow button,
`align="end"` keeps the menu inside the viewport:

```tsx
<DropdownMenuContent align="end" side="bottom">…</DropdownMenuContent>
```

##### Closing behaviour

Selecting an item closes the menu. To keep it open — useful for a column-picker of
checkbox items — prevent the default in `onSelect`:

```tsx
<DropdownMenuCheckboxItem
	checked={visible}
	onCheckedChange={setVisible}
	onSelect={(event) => event.preventDefault()}
>
	Assigned to
</DropdownMenuCheckboxItem>
```

##### Accessibility

- An icon-only trigger needs `aria-label` — see [Button](#button).
- Arrow keys, Home/End, type-ahead, and Escape are wired by Radix.
- `shortcut` renders a display hint only; binding the key is yours.
- Items are `<div role="menuitem">`, so an item can't submit a form. Do the work in
  `onSelect` / `onClick`.
- A `danger` item still needs a confirmation step for anything irreversible — see
  [AlertDialog](#alertdialog).

#### HoverCard

A preview card that appears on hover over a link.

```ts
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@servicenow/react-components/HoverCard";
```

##### When to use

- To preview a referenced record without navigating — a user, a CI, a KB article.

Everything in a hover card must be optional. It doesn't open on touch and needs a
deliberate hover on the desktop, so treat it as a bonus for people who happen to
hover. Anything required belongs on the page.

Use a [Tooltip](#tooltip) for a short line of text, and a
[Popover](#popover) when the content is interactive — hover cards close as
the pointer leaves, which makes them hostile to buttons and inputs.

##### Basic usage

```tsx
import { Avatar } from "@servicenow/react-components/Avatar";
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@servicenow/react-components/HoverCard";

export default function Example() {
	return (
		<p>
			Assigned to{" "}
			<HoverCard openDelay={200}>
				<HoverCardTrigger asChild>
					<a href="/sys_user.do?sys_id=8f2c">Abel Tuter</a>
				</HoverCardTrigger>

				<HoverCardContent side="top">
					<div style={{ display: "flex", gap: 12, maxWidth: 260 }}>
						<Avatar fallback="AT" />
						<div>
							<strong>Abel Tuter</strong>
							<div>Network — Munich</div>
							<div>abel.tuter@example.com</div>
						</div>
					</div>
				</HoverCardContent>
			</HoverCard>
			.
		</p>
	);
}
```

##### Props

###### `HoverCard`

Accepts every prop of `HoverCardProps` (from `@radix-ui/react-hover-card`).

###### `HoverCardTrigger`

Accepts every prop of `HoverCardTriggerProps` (from `@radix-ui/react-hover-card`).

###### `HoverCardContent`

Also accepts every prop of the Radix `HoverCard.Content` primitive (from `@radix-ui/react-hover-card`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `arrow` | `boolean` | No | `true` | Draw the arrow pointing back at the trigger. |

##### Types

_`HoverCard` exports no additional types._

##### Parts

| Part | What it does |
| --- | --- |
| `HoverCard` | Root. Accepts `openDelay` / `closeDelay`. |
| `HoverCardTrigger` | The hover target. Use `asChild` on a link. |
| `HoverCardContent` | The card, portaled to `<body>`. Defaults `sideOffset` to `6` and draws an arrow. |

##### Timing

`openDelay` (default `700`) and `closeDelay` (default `300`) live on the root. For
a record preview, a shorter open delay feels more responsive without firing on
every pass of the pointer:

```tsx
<HoverCard openDelay={200} closeDelay={150}>
```

##### Fetching on open

Trigger the fetch from `onOpenChange` so nothing loads until the card is actually
wanted:

```tsx
<HoverCard onOpenChange={(open) => open && loadUser(sysId)}>
```

##### Accessibility

- The trigger must be a link or button. Radix only opens on focus for focusable
  elements, so a `<span>` trigger locks keyboard users out entirely.
- Content is announced when the card opens on focus, but hover-only users of
  assistive technology won't see it. Keep it to a summary of information available
  by following the link.
- Don't put focusable elements inside. Focus can't reach them reliably before the
  card closes.

#### Popover

A non-modal panel anchored to a trigger, for small interactive content.

```ts
import {
	Popover,
	PopoverAnchor,
	PopoverClose,
	PopoverContent,
	PopoverTrigger,
} from "@servicenow/react-components/Popover";
```

##### When to use

- For a filter panel, a date picker, or a two-field edit attached to a control.
- Anywhere a [Dialog](#dialog) would be too heavy — a popover doesn't block
  the page, and the user keeps their context.

Use a [Tooltip](#tooltip) for a label and a [HoverCard](#hovercard) for a
read-only preview. Both of those close on pointer-out, which makes them unusable
for anything the user has to click.

##### Basic usage

```tsx
import { MixerHorizontalIcon } from "@radix-ui/react-icons";
import { Button } from "@servicenow/react-components/Button";
import { Field, Input } from "@servicenow/react-components/Input";
import {
	Popover,
	PopoverClose,
	PopoverContent,
	PopoverTrigger,
} from "@servicenow/react-components/Popover";

export default function Example() {
	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="secondary" leadingIcon={<MixerHorizontalIcon />}>
					Filter
				</Button>
			</PopoverTrigger>

			<PopoverContent align="start">
				<div style={{ display: "grid", gap: 12, minWidth: 240 }}>
					<Field label="Assignment group" htmlFor="filter-group">
						<Input id="filter-group" placeholder="Network" />
					</Field>
					<div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
						<PopoverClose asChild>
							<Button variant="secondary" size="sm">
								Cancel
							</Button>
						</PopoverClose>
						<PopoverClose asChild>
							<Button size="sm">Apply</Button>
						</PopoverClose>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}
```

##### Props

###### `Popover`

Accepts every prop of `PopoverProps` (from `@radix-ui/react-popover`).

###### `PopoverTrigger`

Accepts every prop of `PopoverTriggerProps` (from `@radix-ui/react-popover`).

###### `PopoverClose`

Accepts every prop of `PopoverCloseProps` (from `@radix-ui/react-popover`).

###### `PopoverAnchor`

Accepts every prop of `PopoverAnchorProps` (from `@radix-ui/react-popover`).

###### `PopoverContent`

Also accepts every prop of the Radix `Popover.Content` primitive (from `@radix-ui/react-popover`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `arrow` | `boolean` | No | `true` | Draw the arrow pointing back at the trigger. |

##### Types

_`Popover` exports no additional types._

##### Parts

| Part | What it does |
| --- | --- |
| `Popover` | Root. Owns `open` / `onOpenChange`. |
| `PopoverTrigger` | The control that opens it. Use `asChild`. |
| `PopoverContent` | The panel, portaled to `<body>`. Defaults `sideOffset` to `6` and draws an arrow. |
| `PopoverClose` | Closes it. Wrap your button with `asChild`. |
| `PopoverAnchor` | Positions the panel against a different element than the trigger. |

##### Anchoring elsewhere

By default the panel is positioned against the trigger. `PopoverAnchor` decouples
the two — useful when a small button should open a panel aligned to the whole row
it sits in:

```tsx
<Popover>
	<PopoverAnchor asChild>
		<div className="row">
			<span>Assignment group</span>
			<PopoverTrigger asChild>
				<Button variant="ghost" iconOnly aria-label="Edit">
					<Pencil1Icon />
				</Button>
			</PopoverTrigger>
		</div>
	</PopoverAnchor>
	<PopoverContent>…</PopoverContent>
</Popover>
```

##### Accessibility

- Focus moves into the panel on open and returns to the trigger on close. Escape
  closes it, as does a click outside.
- Non-modal means the rest of the page stays interactive and in the tab order —
  correct for a filter panel, wrong for anything that must be resolved first. Use
  [Dialog](#dialog) for that.
- The panel needs its own accessible name when it holds more than one control.
  Point at a heading inside it:

  ```tsx
  <PopoverContent aria-labelledby="filter-heading">
  	<h3 id="filter-heading">Filter</h3>
  	…
  </PopoverContent>
  ```

- Setting `arrow={false}` only removes the visual pointer; nothing about the
  semantics changes.

#### Tooltip

A short label that appears on hover or focus.

```ts
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@servicenow/react-components/Tooltip";
```

##### When to use

- To name an icon-only button.
- To expand a truncated value, or explain a term.

A tooltip is supplementary. It doesn't appear on touch, it's easy to miss, and it
can't be interacted with — so nothing essential belongs in one. Use a
[Popover](#popover) for content the user needs to act on, and a
[HoverCard](#hovercard) for a richer read-only preview.

##### Basic usage

```tsx
import { InfoCircledIcon } from "@radix-ui/react-icons";
import { Button } from "@servicenow/react-components/Button";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@servicenow/react-components/Tooltip";

export default function Example() {
	return (
		// One provider per app (or per region) sets the shared open/close timing.
		<TooltipProvider delayDuration={300}>
			<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
				<Tooltip>
					<TooltipTrigger asChild>
						<Button variant="ghost" iconOnly aria-label="About priority">
							<InfoCircledIcon />
						</Button>
					</TooltipTrigger>
					<TooltipContent>Priority is impact × urgency.</TooltipContent>
				</Tooltip>

				<Tooltip>
					<TooltipTrigger asChild>
						<Button variant="secondary">Reassign</Button>
					</TooltipTrigger>
					<TooltipContent side="bottom" arrow={false}>
						Moves the incident to another group.
					</TooltipContent>
				</Tooltip>
			</div>
		</TooltipProvider>
	);
}
```

##### Props

###### `TooltipProvider`

Accepts every prop of `TooltipProviderProps` (from `@radix-ui/react-tooltip`).

###### `Tooltip`

Accepts every prop of `TooltipProps` (from `@radix-ui/react-tooltip`).

###### `TooltipTrigger`

Accepts every prop of `TooltipTriggerProps` (from `@radix-ui/react-tooltip`).

###### `TooltipContent`

Also accepts every prop of the Radix `Tooltip.Content` primitive (from `@radix-ui/react-tooltip`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `arrow` | `boolean` | No | `true` | Draw the arrow pointing back at the trigger. |

##### Types

_`Tooltip` exports no additional types._

##### Parts

| Part | What it does |
| --- | --- |
| `TooltipProvider` | Shares timing across the tooltips inside it. Required. |
| `Tooltip` | Root. One per trigger/content pair. |
| `TooltipTrigger` | The hover/focus target. Use `asChild`. |
| `TooltipContent` | The bubble, portaled to `<body>`. Defaults `sideOffset` to `6` and draws an arrow. |

##### The provider is not optional

`Tooltip` throws without a `TooltipProvider` above it. Mount one near the root of
the app (or per region) and set the timing there — that shared timing is what makes
a row of icon buttons feel like one control instead of several:

```tsx
<TooltipProvider delayDuration={300} skipDelayDuration={300}>
	<App />
</TooltipProvider>
```

[FieldWrapper](#fieldwrapper) renders its own provider for a field's hint, so a
schema-driven form needs no provider of its own.

##### Accessibility

- A tooltip supplements the accessible name; it doesn't replace it. An icon-only
  button still needs `aria-label` — the tooltip doesn't reach a touch user or a
  keyboard user who never focuses it.
- Don't put a tooltip on a `disabled` button. It won't fire (a disabled button
  receives no pointer or focus events). Wrap it in an enabled element, or keep the
  button enabled and explain on click.
- The trigger must be focusable. `asChild` onto a `<span>` gives you a tooltip
  keyboard users can never see.
- Keep it to a phrase. Long text in a bubble that disappears on pointer-out is
  unreadable — and unselectable, since the tooltip closes when you try.

### Layout and navigation

#### Accordion

Stacked sections that expand and collapse.

```ts
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@servicenow/react-components/Accordion";
```

##### When to use

- To split a long form or record view into sections the user opens as needed.
- To hide secondary detail (related records, history) behind a heading.

Use [Tabs](#tabs) instead when the sections are alternatives and only one
should ever be visible; use an accordion when several can be open at once, or
when the content stacks naturally.

##### Basic usage

```tsx
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@servicenow/react-components/Accordion";

export default function Example() {
	return (
		<Accordion type="single" collapsible defaultValue="details">
			<AccordionItem value="details">
				<AccordionTrigger>Details</AccordionTrigger>
				<AccordionContent>
					<p>Opened by Abel Tuter on 3 March, assigned to Network.</p>
				</AccordionContent>
			</AccordionItem>

			<AccordionItem value="notes">
				<AccordionTrigger>Work notes</AccordionTrigger>
				<AccordionContent>
					<p>Escalated after the second callback.</p>
				</AccordionContent>
			</AccordionItem>

			<AccordionItem value="related" disabled>
				<AccordionTrigger>Related records (Disabled)</AccordionTrigger>
				<AccordionContent>
					<p>Nothing related.</p>
				</AccordionContent>
			</AccordionItem>
		</Accordion>
	);
}
```

##### Props

###### `Accordion`

Accepts every prop of `AccordionSingleProps` and `AccordionMultipleProps` (from `@radix-ui/react-accordion`).

###### `AccordionItem`

Accepts every prop of `AccordionItemProps` (from `@radix-ui/react-accordion`).

###### `AccordionTrigger`

Accepts every prop of `AccordionTriggerProps` (from `@radix-ui/react-accordion`).

###### `AccordionContent`

Accepts every prop of `AccordionContentProps` (from `@radix-ui/react-accordion`).

##### Types

_`Accordion` exports no additional types._

##### Single vs. multiple

`type` decides both the behaviour and the shape of `value`:

```tsx
{/* One open at a time. `collapsible` also allows all-closed. */}
<Accordion type="single" collapsible defaultValue="details">

{/* Any number open. `value` is an array. */}
<Accordion type="multiple" defaultValue={["details", "notes"]}>
```

`value` / `onValueChange` make it controlled; `defaultValue` leaves it
uncontrolled. Every `AccordionItem` needs a `value` — that's the id the
accordion tracks.

##### Structure

`AccordionTrigger` renders its own `<h3>` header wrapper and appends the chevron,
so pass just the heading text as `children`. `AccordionContent` adds an inner
padding element around whatever you give it.

```tsx
<AccordionItem value="notes">
	<AccordionTrigger>Work notes</AccordionTrigger>
	<AccordionContent>…</AccordionContent>
</AccordionItem>
```

##### Accessibility

Radix wires the trigger/panel relationship (`aria-expanded`, `aria-controls`,
`role="region"`) and arrow-key movement between triggers, so this comes for free.
Two things stay yours:

- Keep trigger text meaningful on its own — "Work notes", not "More".
- Content in a collapsed panel is hidden from assistive technology and from
  in-page find. Don't collapse something the user must not miss, and don't rely
  on Ctrl-F reaching it.

#### Card

A bordered container with optional header, body, and footer slots.

```ts
import {
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardSubtitle,
	CardTitle,
} from "@servicenow/react-components/Card";
```

##### When to use

- To group one record's summary so it reads as a unit.
- To lay out a dashboard or a grid of comparable items.

Don't nest cards. A card inside a card reads as noise rather than hierarchy —
use a [Separator](#separator) or an [Accordion](#accordion) to divide
content within one card.

##### Basic usage

```tsx
import { Badge } from "@servicenow/react-components/Badge";
import { Button } from "@servicenow/react-components/Button";
import {
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardSubtitle,
	CardTitle,
} from "@servicenow/react-components/Card";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 640 }}>
			<Card>
				<CardHeader>
					<CardTitle>INC0010023</CardTitle>
					<CardSubtitle>Opened 3 March by Abel Tuter</CardSubtitle>
				</CardHeader>
				<CardBody>
					<p>VPN drops every few minutes from the Munich office.</p>
				</CardBody>
				<CardFooter>
					<Badge tone="caution" dot>
						In progress
					</Badge>
					<Button size="sm" variant="secondary">
						Open
					</Button>
				</CardFooter>
			</Card>

			{/* `raised` floats the card above a busy background. */}
			<Card raised>
				<CardBody>
					<p>A card needs no header or footer — the body alone is fine.</p>
				</CardBody>
			</Card>
		</div>
	);
}
```

##### Props

###### `Card`

Also accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `raised` | `boolean` | No | `false` | Lift the card with a drop shadow instead of a flat border — use to float it above a busy background, not to rank cards against each other. |

###### `CardHeader`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

###### `CardTitle`

Accepts every prop of `React.HTMLAttributes<HTMLHeadingElement>` (from `@types/react`).

###### `CardSubtitle`

Accepts every prop of `React.HTMLAttributes<HTMLParagraphElement>` (from `@types/react`).

###### `CardBody`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

###### `CardFooter`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

##### Types

_`Card` exports no additional types._

##### Parts

Every part is optional and every part is a plain element with a class, so you can
use as much or as little of the set as the content needs.

| Part | Element | Notes |
| --- | --- | --- |
| `Card` | `<div>` | The bordered container. |
| `CardHeader` | `<div>` | Holds the title and subtitle. |
| `CardTitle` | `<h3>` | Fixed level — see below. |
| `CardSubtitle` | `<p>` | Secondary line under the title. |
| `CardBody` | `<div>` | The main content. |
| `CardFooter` | `<div>` | Metadata and actions. |

##### Making a card clickable

The card has no interactive behaviour of its own, and adding `onClick` to the
container makes it unreachable by keyboard. Put the affordance on a real control
inside instead — usually a link on the title:

```tsx
<Card>
	<CardHeader>
		<CardTitle>
			<a href={`/incident.do?sys_id=${record.sysId}`}>{record.number}</a>
		</CardTitle>
	</CardHeader>
	<CardBody>…</CardBody>
</Card>
```

##### Accessibility

- `CardTitle` always renders `<h3>`. If that breaks the page's heading order,
  don't use `CardTitle` — put your own correctly-levelled heading inside
  `CardHeader`, which is a plain `<div>`.
- A card is a `<div>`, so it contributes no landmark or grouping semantics. For a
  set of cards, wrap them in a `<ul>`/`<li>` (or add `role="list"`) so assistive
  technology announces how many there are.

#### NavigationMenu

A horizontal nav bar whose items can open panels of links.

```ts
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	NavigationMenuViewport,
} from "@servicenow/react-components/NavigationMenu";
```

##### When to use

- For an app's top-level navigation, where some sections need a panel of links.

This is for **navigation** — items that change the URL. For a menu of actions use
[DropdownMenu](#dropdownmenu); the two look similar but announce very
differently, and the semantics here (a `<nav>` of links) are what let assistive
technology treat the bar as a landmark.

##### Basic usage

```tsx
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	NavigationMenuViewport,
} from "@servicenow/react-components/NavigationMenu";

export default function Example() {
	return (
		<NavigationMenu>
			<NavigationMenuList>
				<NavigationMenuItem>
					<NavigationMenuTrigger>Incidents</NavigationMenuTrigger>
					<NavigationMenuContent>
						<NavigationMenuLink href="/incident_list.do">
							All incidents
						</NavigationMenuLink>
						<NavigationMenuLink href="/incident_list.do?sysparm_query=active=true">
							Open incidents
						</NavigationMenuLink>
					</NavigationMenuContent>
				</NavigationMenuItem>

				<NavigationMenuItem>
					<NavigationMenuTrigger>Requests</NavigationMenuTrigger>
					<NavigationMenuContent>
						<NavigationMenuLink href="/sc_request_list.do">
							My requests
						</NavigationMenuLink>
					</NavigationMenuContent>
				</NavigationMenuItem>

				{/* A plain link needs no trigger or content. */}
				<NavigationMenuItem>
					<NavigationMenuLink href="/kb_view.do">Knowledge</NavigationMenuLink>
				</NavigationMenuItem>
			</NavigationMenuList>

			{/* Where the open panel renders. Omit it and panels render in place. */}
			<NavigationMenuViewport />
		</NavigationMenu>
	);
}
```

##### Props

###### `NavigationMenu`

Accepts every prop of `NavigationMenuProps` (from `@radix-ui/react-navigation-menu`).

###### `NavigationMenuList`

Accepts every prop of `NavigationMenuListProps` (from `@radix-ui/react-navigation-menu`).

###### `NavigationMenuItem`

Accepts every prop of `NavigationMenuItemProps` (from `@radix-ui/react-navigation-menu`).

###### `NavigationMenuTrigger`

Accepts every prop of `NavigationMenuTriggerProps` (from `@radix-ui/react-navigation-menu`).

###### `NavigationMenuLink`

Accepts every prop of `NavigationMenuLinkProps` (from `@radix-ui/react-navigation-menu`).

###### `NavigationMenuContent`

Accepts every prop of `NavigationMenuContentProps` (from `@radix-ui/react-navigation-menu`).

###### `NavigationMenuViewport`

Accepts every prop of `NavigationMenuViewportProps` (from `@radix-ui/react-navigation-menu`).

##### Types

_`NavigationMenu` exports no additional types._

##### Parts

| Part | Element | What it does |
| --- | --- | --- |
| `NavigationMenu` | `<nav>` | Root. Owns which item is open. |
| `NavigationMenuList` | `<ul>` | The row of items. |
| `NavigationMenuItem` | `<li>` | One item — a link, or a trigger plus content. |
| `NavigationMenuTrigger` | `<button>` | Opens the item's panel. Appends a caret. |
| `NavigationMenuContent` | `<div>` | The panel of links. |
| `NavigationMenuLink` | `<a>` | A link, in the bar or in a panel. |
| `NavigationMenuViewport` | `<div>` | Where open panels render. |

##### The viewport

With a `NavigationMenuViewport`, every panel renders in that one shared box —
which is what lets panels animate between sizes as the user moves along the bar.
Place it after the list, inside the root. Omit it and each panel renders inside
its own item instead.

##### Marking the current page

Set `active` on the link for the current route so it's styled and announced as
current:

```tsx
<NavigationMenuLink href="/incident_list.do" active={pathname === "/incident_list.do"}>
	All incidents
</NavigationMenuLink>
```

With a router, keep the semantics by passing `asChild`:

```tsx
<NavigationMenuLink asChild>
	<Link to="/incidents">Incidents</Link>
</NavigationMenuLink>
```

##### Accessibility

- The root is a real `<nav>`. Give it an `aria-label` when a page has more than one
  nav, so they can be told apart.
- Radix handles arrow-key movement along the bar, Escape to close, and focus
  moving into an open panel.
- A trigger is a button, not a link — it opens a panel and navigates nowhere. If
  a section is both a destination and a parent, add a link for the section itself
  as the first item in its panel.

#### ScrollArea

A scrollable region with consistently styled scrollbars.

```ts
import { ScrollArea } from "@servicenow/react-components/ScrollArea";
```

##### When to use

- For a bounded region that scrolls independently of the page — a long option
  list, a work-notes stream, a dialog body.

Don't wrap the page in one. Browser scrolling comes with behaviour you'd be
throwing away: scroll anchoring, find-in-page scrolling, and the OS's own
scrollbar preferences.

##### Basic usage

```tsx
import { ScrollArea } from "@servicenow/react-components/ScrollArea";

const notes = Array.from({ length: 24 }, (_, i) => ({
	id: `note-${i}`,
	text: `Work note ${i + 1} — callback attempted.`,
}));

export default function Example() {
	return (
		// A bounded height is required — without one there is nothing to scroll.
		<ScrollArea style={{ height: 200, maxWidth: 360 }}>
			<ul style={{ margin: 0, paddingInlineStart: 20 }}>
				{notes.map((note) => (
					<li key={note.id}>{note.text}</li>
				))}
			</ul>
		</ScrollArea>
	);
}
```

##### Props

Also accepts every prop of the Radix `ScrollArea.Root` primitive (from `@radix-ui/react-scroll-area`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `viewportClassName` | `string` | No | - | Extra class on the inner scrolling viewport, not the outer root. |
| `style` | `React.CSSProperties` | No | - | Styles on the root. Give it a bounded `height`/`maxHeight` — without one there is nothing to scroll. |

##### Types

_`ScrollArea` exports no additional types._

##### It needs a bounded size

The most common mistake is expecting the component to constrain itself. Nothing
scrolls until the root has a height smaller than its content — from `style`, a
class, or a flex/grid parent:

```tsx
<ScrollArea style={{ height: 240 }}>…</ScrollArea>
<ScrollArea style={{ flex: 1, minHeight: 0 }}>…</ScrollArea>
```

That `minHeight: 0` matters inside a flex column: a flex item's default
`min-height: auto` lets it grow to fit its content, so the height never binds and
nothing scrolls.

##### Structure

The component renders a root, a viewport, both scrollbars, and the corner. Your
children go in the viewport, so `className` styles the outer box and
`viewportClassName` styles the scrolling one — padding usually belongs on the
latter:

```tsx
<ScrollArea style={{ height: 240 }} viewportClassName="p-3">…</ScrollArea>
```

##### Accessibility

- The viewport is focusable and responds to arrow keys, Page Up/Down, Home, and
  End, so keyboard users can scroll it. Give it a name when it's a meaningful
  region: `<ScrollArea aria-label="Work notes">`.
- The scrollbars are custom elements. Native find-in-page still scrolls the
  viewport, but scroll anchoring and some browser gestures don't apply — one more
  reason to keep these regions small and bounded.
- Content is not hidden from assistive technology when scrolled out of view, so a
  screen-reader user reads the whole list regardless of the visible height.

#### Separator

A rule between groups of content.

```ts
import { Separator } from "@servicenow/react-components/Separator";
```

##### When to use

- Between sections of a form, a card, or a menu, where whitespace alone isn't
  enough.
- Vertically, between inline items in a row of metadata.

Whitespace is usually the better divider. Reach for a rule when the groups are
genuinely distinct and the layout is dense.

##### Basic usage

```tsx
import { Separator } from "@servicenow/react-components/Separator";

export default function Example() {
	return (
		<div style={{ maxWidth: 360 }}>
			<h3>Details</h3>
			<p>VPN drops every few minutes from the Munich office.</p>

			{/* Between sections — semantic, so it stays in the accessibility tree. */}
			<Separator />

			<h3>Resolution</h3>
			<p>Replaced the concentrator certificate.</p>

			{/* Inside a row — decorative, so assistive technology skips it. */}
			<div
				style={{
					display: "flex",
					gap: 12,
					alignItems: "center",
					marginTop: 16,
				}}
			>
				<span>Priority 2</span>
				<Separator orientation="vertical" decorative style={{ height: 16 }} />
				<span>Network</span>
				<Separator orientation="vertical" decorative style={{ height: 16 }} />
				<span>Munich</span>
			</div>
		</div>
	);
}
```

##### Props

A rule between groups of content. Set `orientation="vertical"` for a divider inside a row, and `decorative` when it carries no semantic meaning (so it's hidden from assistive technology).

Accepts every prop of the Radix `Separator.Root` primitive (from `@radix-ui/react-separator`).

##### Types

_`Separator` exports no additional types._

##### Vertical separators need a height

A vertical separator has no intrinsic height and collapses to nothing unless its
container gives it one — a flex row with `align-items: stretch`, or an explicit
value:

```tsx
<Separator orientation="vertical" decorative style={{ height: 16 }} />
```

##### `decorative` is the important prop

It decides whether the rule exists for assistive technology:

- **Omit it** when the rule marks a real boundary between sections. It renders as
  `role="separator"`, and a screen-reader user learns the sections are distinct.
- **Set it** when the rule is visual filler — the dots between inline metadata,
  say. It gets `role="none"`, so it isn't announced.

Getting this backwards is the usual mistake: a row of five decorative dividers
announced as five separators is noise.

##### Accessibility

- `decorative` as above.
- A separator conveys structure, never content. Don't use one instead of a
  heading; a rule tells a screen-reader user *that* something changed, not *what*.
- Menu components ship their own separators
  ([DropdownMenu](#dropdownmenu), [Select](#select),
  [ContextMenu](#contextmenu)) with the right roles for a menu. Use those
  inside menus rather than this one.

#### Tabs

Alternative views of the same subject, one visible at a time.

```ts
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@servicenow/react-components/Tabs";
```

##### When to use

- To split one record into peer views — Details, Work notes, Related records.

Use an [Accordion](#accordion) when the sections aren't alternatives and the
user may want several open. Don't use tabs for steps in a sequence: tabs imply the
panels are independent, and a wizard needs to control the order.

Above about six tabs, the row wraps or scrolls and stops being scannable — a
[Select](#select) or side navigation reads better at that point.

##### Basic usage

```tsx
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@servicenow/react-components/Tabs";

export default function Example() {
	return (
		<Tabs defaultValue="details">
			<TabsList>
				<TabsTrigger value="details">Details</TabsTrigger>
				<TabsTrigger value="notes">Work notes</TabsTrigger>
				<TabsTrigger value="related">Related records</TabsTrigger>
				<TabsTrigger value="audit" disabled>
					Audit
				</TabsTrigger>
			</TabsList>

			<TabsContent value="details">
				<p>VPN drops every few minutes from the Munich office.</p>
			</TabsContent>
			<TabsContent value="notes">
				<p>Escalated after the second callback.</p>
			</TabsContent>
			<TabsContent value="related">
				<p>No related records.</p>
			</TabsContent>
			<TabsContent value="audit">
				<p>Audit history is unavailable.</p>
			</TabsContent>
		</Tabs>
	);
}
```

##### Props

###### `Tabs`

Accepts every prop of `TabsProps` (from `@radix-ui/react-tabs`).

###### `TabsList`

Accepts every prop of `TabsListProps` (from `@radix-ui/react-tabs`).

###### `TabsTrigger`

Accepts every prop of `TabsTriggerProps` (from `@radix-ui/react-tabs`).

###### `TabsContent`

Accepts every prop of `TabsContentProps` (from `@radix-ui/react-tabs`).

##### Types

_`Tabs` exports no additional types._

##### Wiring

Every `TabsTrigger` pairs with the `TabsContent` that has the same `value`:

```tsx
<Tabs defaultValue="details">
	<TabsList>
		<TabsTrigger value="details">Details</TabsTrigger>
	</TabsList>
	<TabsContent value="details">…</TabsContent>
</Tabs>
```

`value` / `onValueChange` make it controlled — which is what you want if the tab
belongs in the URL, so a link can open a specific one and reload keeps it:

```tsx
<Tabs value={tab} onValueChange={(next) => setSearchParams({ tab: next })}>
```

##### Mounting behaviour

An inactive panel is unmounted by default, so its state resets when the user comes
back. To preserve it — an in-progress form, a scroll position — keep it mounted and
let the panel hide instead:

```tsx
<TabsContent value="notes" forceMount hidden={tab !== "notes"}>
```

Watch the cost: `forceMount` on every panel means every panel's data loads up
front.

##### Accessibility

- Radix wires the `tablist`/`tab`/`tabpanel` roles, arrow-key movement, and
  Home/End. Tab moves out of the tablist to the active panel, not between tabs.
- Keep trigger labels short and distinct. They're read as a set, so "Details",
  "Notes", "Related" works; "More information" twice does not.
- A hidden panel is out of the accessibility tree and out of find-in-page. Don't
  bury anything required in a non-default tab.
- A disabled tab is announced as unavailable and skipped by arrow keys. If a tab is
  empty rather than forbidden, keep it enabled and explain the emptiness in the
  panel.

### Display

#### Avatar

A person's picture, with initials or an icon as the fallback.

```ts
import { Avatar } from "@servicenow/react-components/Avatar";
```

##### When to use

- Beside a name — assignee, caller, work-note author.
- In a list of people, where the picture helps scanning.

An avatar is decoration next to a name, not a substitute for it. On its own it
identifies nobody.

##### Basic usage

```tsx
import { PersonIcon } from "@radix-ui/react-icons";
import { Avatar } from "@servicenow/react-components/Avatar";

export default function Example() {
	return (
		<div style={{ display: "flex", gap: 8, alignItems: "center" }}>
			{/* Image, with initials shown until it loads (or if it fails). */}
			<Avatar
				src="/api/now/attachment/8f2c/file"
				alt="Abel Tuter"
				fallback="AT"
			/>

			{/* No image — initials only. The name is beside it, so no alt text. */}
			<Avatar fallback="BB" size="sm" />
			<Avatar fallback="CC" size="lg" />

			{/* Unknown user. */}
			<Avatar fallback={<PersonIcon />} />
		</div>
	);
}
```

##### Props

Also accepts every prop of the Radix `Avatar.Root` primitive (from `@radix-ui/react-avatar`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `src` | `string` | No | - | Image URL. Omit to render only the `fallback`. |
| `alt` | `string` | No | `""` | Alt text for the image. Set `""` (the default) when the adjacent text already names the person, so screen readers don't announce it twice. |
| `fallback` | `React.ReactNode` | No | - | Shown until the image loads, and permanently if it fails or `src` is omitted — typically initials or an icon. |
| `size` | `AvatarSize` | No | `"md"` | Diameter scale. |

##### Types

| Type | Definition | Description |
| --- | --- | --- |
| `AvatarSize` | `'sm' \| 'md' \| 'lg'` | Avatar diameter scale. |

##### How the fallback works

The image and the fallback are both rendered; the fallback shows until the image
loads and stays if it fails. With a `src` present, the fallback is delayed 200ms
so a cached image doesn't produce a flash of initials. With no `src`, it shows
immediately.

That makes `fallback` the thing worth getting right — user pictures in
ServiceNow are frequently missing:

```tsx
<Avatar src={user.photo} alt={user.name} fallback={initials(user.name)} />
```

##### Accessibility

- `alt` describes the image. When the person's name is already beside the avatar,
  leave it as `""` (the default) so the name isn't announced twice.
- Set `alt` only when the avatar is the sole identifier — an author column with no
  visible name, say.
- The fallback is text or an icon inside the avatar, so an icon fallback
  announces nothing. That's the right outcome for a decorative avatar; if the
  avatar has to carry the identity, use initials plus `alt`.
- An avatar is not interactive. To make one clickable, wrap it in a
  [Button](#button) or an `<a>` that has its own accessible name.

#### Badge

A small inline label for status, counts, or categories.

```ts
import { Badge } from "@servicenow/react-components/Badge";
```

##### When to use

- To show a record's status or priority next to its title.
- To tag an item with a short, stable category.
- To draw attention to something new or changed.

Reach for [Button](#button) instead if the thing is clickable — a badge is
never interactive.

##### Basic usage

```tsx
import { Badge } from "@servicenow/react-components/Badge";

export default function Example() {
	return (
		<div style={{ display: "flex", gap: 8, alignItems: "center" }}>
			<Badge>Draft</Badge>
			<Badge tone="accent">New</Badge>
			<Badge tone="positive" dot>
				Resolved
			</Badge>
			<Badge tone="caution" dot>
				Awaiting info
			</Badge>
			<Badge tone="negative" dot>
				Breached
			</Badge>
			<Badge tone="outline">P4</Badge>
		</div>
	);
}
```

##### Props

Also accepts every prop of `React.HTMLAttributes<HTMLSpanElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `tone` | `BadgeTone` | No | `"neutral"` | Semantic color. |
| `dot` | `boolean` | No | `false` | Show a leading status dot before the label. |

##### Types

| Type | Definition | Description |
| --- | --- | --- |
| `BadgeTone` | `'neutral' \| 'accent' \| 'positive' \| 'negative' \| 'caution' \| 'outline'` | Semantic color of a badge. `outline` is the low-emphasis, borderless-fill variant. |

##### Accessibility

The badge renders a plain `<span>` with no ARIA role, so its text is read
inline with the surrounding content. Two consequences worth planning for:

- `dot` draws a decorative dot that is hidden from assistive technology, so the
  label must carry the meaning on its own. `<Badge tone="negative" dot>Breached</Badge>`
  reads as "Breached"; a badge with only a dot and no text reads as nothing.
- Colour alone is not a status. `tone` is a visual cue layered on top of the
  label, never a replacement for it.

If a badge's value changes in response to something the user did elsewhere on
the page, put it inside a live region so the change is announced:

```tsx
<span aria-live="polite">
	<Badge tone="accent">{unread} unread</Badge>
</span>
```

#### Button

A clickable action, with variants for how much weight it should carry.

```ts
import { Button } from "@servicenow/react-components/Button";
```

##### When to use

- To run an action — save, delete, add, cancel.
- To open a dialog, menu, or popover (pass it through `asChild` on that
  component's trigger).

For navigation, use an `<a>`. A button that changes the URL confuses keyboard
and screen-reader users, who expect Enter on a link and Space on a button.

##### Basic usage

```tsx
import { PlusIcon, TrashIcon } from "@radix-ui/react-icons";
import { Button } from "@servicenow/react-components/Button";

export default function Example() {
	return (
		<div style={{ display: "flex", gap: 8, alignItems: "center" }}>
			<Button onClick={() => console.log("saved")}>Save</Button>
			<Button variant="secondary">Cancel</Button>
			<Button variant="tertiary" leadingIcon={<PlusIcon />}>
				Add note
			</Button>
			<Button variant="danger" leadingIcon={<TrashIcon />}>
				Delete
			</Button>
			<Button variant="ghost" size="sm">
				Skip
			</Button>
			<Button variant="ghost" iconOnly aria-label="Delete attachment">
				<TrashIcon />
			</Button>
			<Button disabled>Unavailable</Button>
		</div>
	);
}
```

##### Props

Also accepts every prop of `React.ButtonHTMLAttributes<HTMLButtonElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `variant` | `ButtonVariant` | No | `"primary"` | Visual emphasis. |
| `size` | `ButtonSize` | No | `"md"` | Height/padding scale. |
| `iconOnly` | `boolean` | No | `false` | Render as a square icon button — equal padding, no text gap. Pass a single icon as `children` and set an `aria-label`. |
| `leadingIcon` | `React.ReactNode` | No | - | Icon rendered before the label. |
| `trailingIcon` | `React.ReactNode` | No | - | Icon rendered after the label. |

`type` defaults to `"button"`, not the HTML default of `"submit"` — a button
inside a form won't submit it unless you ask for that explicitly:

```tsx
<Button type="submit">Save</Button>
```

##### Types

| Type | Definition | Description |
| --- | --- | --- |
| `ButtonVariant` | `'primary' \| 'secondary' \| 'tertiary' \| 'danger' \| 'ghost'` | Visual emphasis of a button. One `primary` per view; `danger` for destructive actions; `ghost` for chrome that shouldn't compete with content. |
| `ButtonSize` | `'sm' \| 'md' \| 'lg'` | Button height/padding scale. |

##### Choosing a variant

| Variant | Use it for |
| --- | --- |
| `primary` | The one action the view is about. At most one per view. |
| `secondary` | Real alternatives to the primary action — Cancel, Back. |
| `tertiary` | Useful-but-quiet actions that still need a visible edge. |
| `danger` | Destructive actions. Always confirm first — see [AlertDialog](#alertdialog). |
| `ghost` | Chrome that shouldn't compete with content: toolbar icons, row actions. |

##### Icons

`leadingIcon` and `trailingIcon` sit either side of the label and are wrapped in
a decorative span, so they're skipped by assistive technology — the label
carries the meaning.

`iconOnly` drops the label entirely, which means nothing announces the button
unless you name it:

```tsx
<Button variant="ghost" iconOnly aria-label="Delete attachment">
	<TrashIcon />
</Button>
```

##### Accessibility

- An icon-only button needs `aria-label`. Without one it announces as "button".
- `disabled` removes the button from the tab order, so a keyboard user can't
  reach it to find out why it's off. When the reason matters, keep the button
  enabled and explain on click, or pair it with a [Tooltip](#tooltip) on a
  wrapping element (a tooltip on a disabled button never fires).
- Async work should disable the button and change its label (`"Saving…"`) so the
  state change is announced rather than only shown.

#### Progress

A horizontal bar showing how far along something is.

```ts
import { Progress } from "@servicenow/react-components/Progress";
```

##### When to use

- For a determinate task where you know the total — an upload, an import, a
  multi-step wizard.
- As a meter for a quantity against a limit — SLA elapsed, storage used.

##### Basic usage

```tsx
import { Progress } from "@servicenow/react-components/Progress";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			<div>
				<label htmlFor="upload">Uploading attachment</label>
				<Progress id="upload" value={62} aria-label="Uploading attachment" />
			</div>

			<Progress value={100} tone="positive" aria-label="Import complete" />
			<Progress value={88} tone="caution" aria-label="Storage used" />
			<Progress value={97} tone="negative" aria-label="SLA elapsed" />

			{/* `value={null}` is the indeterminate state — total unknown. */}
			<Progress value={null} aria-label="Working" />
		</div>
	);
}
```

##### Props

Also accepts every prop of the Radix `Progress.Root` primitive (from `@radix-ui/react-progress`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `tone` | `ProgressTone` | No | `"accent"` | Semantic color of the fill. |

##### Types

| Type | Definition | Description |
| --- | --- | --- |
| `ProgressTone` | `'accent' \| 'positive' \| 'caution' \| 'negative'` | Semantic color of the filled portion of the bar. |

##### Value handling

`value` and `max` come from Radix, with a couple of behaviours added here:

- `value` defaults to `0` and `max` to `100`.
- `value` is clamped to `0…max`, so an out-of-range number can't overflow the bar.
- `value={null}` is the indeterminate state — "working, total unknown". The fill
  sits at zero and the ARIA value is omitted, so it announces as busy rather than
  as 0%.

```tsx
<Progress value={bytesSent} max={bytesTotal} aria-label="Uploading" />
<Progress value={null} aria-label="Working" />
```

##### Accessibility

- The bar has `role="progressbar"` but no built-in name. Give it `aria-label`, or
  point `aria-labelledby` at a visible label.
- The percentage is announced from `value`/`max`, so you don't need to put it in
  the label — and shouldn't, since a label that changes on every tick is noisy.
- `tone` is decoration. A user who can't distinguish the colours gets the same
  information from the value; don't encode "over budget" in colour alone.
- For an indeterminate wait longer than a moment, say what's happening in text
  beside the bar. "Working" with no bar is more useful than an animated bar with no
  words.

### Hooks

The data layer behind the schema-driven components, exported so you can drive things yourself.

#### useGlideForm

Loads a record's schema, UI layout, and data for a `(table, sysId)` pair.

```ts
import { useGlideForm } from "@servicenow/react-components/hooks/useGlideForm";
```

```ts
function useGlideForm(
	table: string,
	sysId: string | null,
	options?: LoadGlideFormOptions,
): UseGlideFormState;
```

##### When to use

- To transform the schema before a form sees it — trim fields, retitle, reorder.
- To render something other than a form from the loaded record.

[NowForm](#nowform) in table mode calls this for you. Reach for the
hook only when you need to get between the fetch and the render.

##### Basic usage

```tsx
import { useGlideForm } from "@servicenow/react-components/hooks/useGlideForm";
import { NowForm } from "@servicenow/react-components/NowForm";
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
			onSubmit={async () => {
				await reload();
			}}
		/>
	);
}
```

##### Result

###### `UseGlideFormState`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `form` | `LoadGlideFormResult \| null` | Yes | - |  |
| `error` | `string \| null` | Yes | - |  |
| `reload` | `() => Promise<void>` | Yes | - | Re-fetch the record from the server (e.g. after a save) and replace the form in place — keeps the current form visible while it refreshes, so server-recalculated fields (business rules, derived values) show up without blanking the screen. |

`form` is a `LoadGlideFormResult`, which carries rather more than the schema:

| Field | What it holds |
| --- | --- |
| `schema` | The record's JSON Schema. |
| `ui` | The UI Schema derived from the platform form layout. |
| `data` | Current field values. |
| `displayValues` | Resolved labels for reference fields. |
| `meta` | `sysId`, `modCount`, `encodedRecord`, and ACL flags. |
| `formMessages` / `fieldMessages` | Server-supplied messages. |
| `dataLookupFields` | Fields driven by data-lookup definitions — see [`useDataLookup`](#usedatalookup). |
| `actions` | Platform UI actions, when the instance exposes them in the same round-trip. |

##### Loading and errors

`form` is `null` while loading, so `!form` is the loading test — there's no separate
flag. `error` holds the message on failure.

`sysId === null` loads the empty form: the table's create layout, with defaults and
no record values.

##### Options

`options` mirrors the loader's variables — `view`, `query`, `parentTable`,
`parentRecordSysId`, `expandGlideVars`, `skipRelatedListEval`. They're compared by
value, not by identity, so an inline object literal won't refire the fetch on every
render:

```ts
const { form } = useGlideForm("incident", sysId, { view: "esc" });
```

##### Reloading

`reload()` re-fetches and replaces the form in place, keeping the current one
visible while it refreshes — so server-recalculated fields (business rules, derived
values) appear after a save without the screen blanking.

```ts
await save(data);
await reload();
```

#### useGlideList

Loads a page of records from a Glide table.

```ts
import { useGlideList } from "@servicenow/react-components/hooks/useGlideList";
```

```ts
function useGlideList(
	table: string,
	options?: LoadGlideListOptions,
): UseGlideListState;
```

##### When to use

- To render your own list UI over Glide data — cards, a chart, a picker.
- To read a table's list layout (its columns and labels) without rendering a table.

[NowList](#nowlist) in table mode calls this for you, and it already handles
sorting, filtering, grouping, and paging. Use the hook when you want the data but
not that UI.

##### Basic usage

```tsx
import { useGlideList } from "@servicenow/react-components/hooks/useGlideList";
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

##### Result

###### `ListSort`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `field` | `string` | Yes | - |  |
| `dir` | `'asc' \| 'desc'` | Yes | - |  |

###### `UseGlideListState`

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

##### Options

`LoadGlideListOptions` covers `fields`, `query`, `orderBy`, `orderDir`, `limit`,
`offset`, `view`, and `groupBy`. They're compared by value, so an inline object is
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

##### Loading behaviour

On a refetch — a new page, a new sort, a changed query — the previous `records` stay
put and `loading` flips to `true`. The list doesn't blank between pages, which is
the behaviour you want and the thing you'd otherwise have to build.

`records` is `null` only until the first response arrives, so that's the
first-load test:

```tsx
if (records === null) return <Spinner />;
return <div aria-busy={loading}>…</div>;
```

##### Reading a row

A `ListRecord` is `{ sysId, fields, className?, displayValue? }`, and each entry in
`fields` carries both the stored value and the display value:

```tsx
record.fields.assigned_to?.value;        // sys_id
record.fields.assigned_to?.displayValue; // "Abel Tuter"
```

Use `displayValue` for anything a person reads.

##### Grouping

Pass `groupBy` and the server buckets the rows. `groups` then holds the buckets with
their true totals across all pages, and `groupCount` is how many groups exist
overall — which is what lets a pager step through groups rather than rows.

#### useGlideSubmit

Saves a record through the Glide record API — insert or update, decided by the
sys_id.

```ts
import { useGlideSubmit } from "@servicenow/react-components/hooks/useGlideSubmit";
```

```ts
function useGlideSubmit(table: string, sysId: string): UseGlideSubmitResult;
```

##### When to use

- To drive submit yourself from a schema-mode [NowForm](#nowform).
- To save from a hand-built form without reimplementing the insert/update split.

Table mode wires this automatically, so you only need it when the form doesn't
know its own table.

##### Basic usage

```tsx
import { useGlideSubmit } from "@servicenow/react-components/hooks/useGlideSubmit";
import { NowForm } from "@servicenow/react-components/NowForm";
import type { JSONSchema7 } from "json-schema";
import { useState } from "react";

const schema: JSONSchema7 = {
	type: "object",
	properties: {
		short_description: { type: "string", title: "Summary" },
		description: { type: "string", title: "Description" },
	},
	required: ["short_description"],
};

export default function Example() {
	const [data, setData] = useState<Record<string, unknown>>({});
	// `"-1"` (or "") means "new record", so `submit` inserts and resolves with
	// the new sys_id. An existing sys_id updates in place.
	const { submit, status, error } = useGlideSubmit("incident", "-1");

	return (
		<>
			<NowForm
				schema={schema}
				data={data}
				onChange={setData}
				submitLabel={status === "saving" ? "Creating…" : "Create"}
				onSubmit={async (event) => {
					const { sysId } = await submit(event.data);
					if (sysId) console.log("created", sysId);
				}}
			/>
			{/* `error` is a GlideWriteError; `.message` is the user-safe reason. */}
			{error ? <p role="alert">{error.message}</p> : null}
		</>
	);
}
```

##### Result

| Type | Definition | Description |
| --- | --- | --- |
| `SubmitStatus` | `'idle' \| 'saving' \| 'error'` |  |

###### `SubmitResult`

Result of a save.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `sysId` | `string` | No | - | The new record's sys_id, on insert. Absent on update. |
| `status` | `'success' \| 'partial'` | Yes | - | `'partial'` when the server didn't keep every submitted value. |
| `fieldErrors` | `Record<string, string[]>` | Yes | - | Per-field reasons, keyed by field name, ready to merge into a form's inline errors. |
| `fieldWriteErrors` | `FieldWriteError[]` | Yes | - | The same reasons with their full detail (submitted vs. stored value). |
| `serverValues` | `Record<string, string>` | Yes | - | What the server actually stored, for fields it reported on. |
| `serverMessages` | `ValidationFormMessage[]` | Yes | - | What the rules that ran said, via `gs.addInfoMessage`. Not a failure signal: a rule may narrate a save it allowed. |

###### `UseGlideSubmitResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `submit` | `(data: Record<string, unknown>) => Promise<SubmitResult>` | Yes | - |  |
| `status` | `SubmitStatus` | Yes | - |  |
| `error` | `GlideWriteError \| null` | Yes | - | The last failure: show `error.message`, branch on `error.kind`, and prefer `error.serverMessages` when a rule explained the refusal itself. |

##### Insert vs. update

The `sysId` you pass decides which happens:

| `sysId` | Behaviour | Resolves with |
| --- | --- | --- |
| `""` or `"-1"` | Inserts a new record | `{ sysId }` — the new record's id |
| Anything else | Updates that record in place | `{}` |

So a create form passes `"-1"` and reads the id back:

```ts
const { sysId } = await submit(data);
if (sysId) navigate(`/incident/${sysId}`);
```

##### Status and errors

`status` moves `'idle'` → `'saving'` → `'idle'`, or `'error'` on failure. `error`
holds the message.

A rule that refused the write may have said why, on `error.serverMessages` — the
same messages a resolved save reports as `SubmitResult.serverMessages`. Prefer
them over `error.message`, which is only our generic per-kind wording.

`submit` **rethrows** after recording the error, so a caller that awaits it must
handle the rejection — including inside `NowForm`'s `onSubmit`, where a throw
is treated as preventing the default save and surfaces as the form's `submitError`.
That's usually the behaviour you want; catch it only if you're handling the failure
some other way.

#### useGlideDelete

Deletes a record through the Glide record API.

```ts
import { useGlideDelete } from "@servicenow/react-components/hooks/useGlideDelete";
```

```ts
function useGlideDelete(table: string, sysId: string): UseGlideDeleteResult;
```

##### When to use

- To wire your own Delete control outside a form.
- To delete from a list row or a detail header.

[NowForm](#nowform) in table mode wires its Delete action with this
already, including the confirmation dialog — so reach for the hook only when the
control lives somewhere the form doesn't reach.

##### Basic usage

```tsx
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@servicenow/react-components/AlertDialog";
import { Button } from "@servicenow/react-components/Button";
import { useGlideDelete } from "@servicenow/react-components/hooks/useGlideDelete";

export default function Example({
	sysId,
	onDeleted,
}: {
	sysId: string;
	onDeleted: () => void;
}) {
	const { remove, status, error } = useGlideDelete("incident", sysId);

	return (
		<>
			<AlertDialog>
				<AlertDialogTrigger asChild>
					<Button variant="danger" disabled={status === "deleting"}>
						{status === "deleting" ? "Deleting…" : "Delete"}
					</Button>
				</AlertDialogTrigger>
				<AlertDialogContent>
					<AlertDialogTitle>Delete this incident?</AlertDialogTitle>
					<AlertDialogDescription>This can't be undone.</AlertDialogDescription>
					<AlertDialogFooter>
						<AlertDialogCancel asChild>
							<Button variant="secondary">Cancel</Button>
						</AlertDialogCancel>
						<AlertDialogAction asChild>
							<Button
								variant="danger"
								onClick={async () => {
									// `remove` rethrows, so guard if you handle it here.
									await remove();
									onDeleted();
								}}
							>
								Delete
							</Button>
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
			{/* `error` is a GlideWriteError; `.message` is the user-safe reason —
			    a rule blocking the delete reads as such, not as a raw 403. */}
			{error ? <p role="alert">{error.message}</p> : null}
		</>
	);
}
```

##### Result

| Type | Definition | Description |
| --- | --- | --- |
| `DeleteStatus` | `'idle' \| 'deleting' \| 'error'` |  |

###### `UseGlideDeleteResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `remove` | `() => Promise<ValidationFormMessage[]>` | Yes | - | Resolves with what the rules that ran said, `[]` when they said nothing. |
| `status` | `DeleteStatus` | Yes | - |  |
| `error` | `GlideWriteError \| null` | Yes | - | The last failure: show `error.message`, branch on `error.kind`, and prefer `error.serverMessages` when a rule explained the refusal itself. |

##### Status and errors

`status` moves `'idle'` → `'deleting'` → `'idle'`, or `'error'` on failure. `error`
holds the message.

A rule that refused the delete may have said why, on `error.serverMessages` —
prefer it over `error.message`, which is only our generic per-kind wording. A
delete the rules *allowed* resolves with their messages instead, since the record
is gone and can no longer carry them:

```ts
const messages = await remove();
// e.g. [{ level: 'info', message: 'Linked tasks were reassigned.' }]
```

`remove` **rethrows** after recording the error, so `await remove()` needs handling
if you're doing anything after it:

```ts
try {
	await remove();
	navigate("/incidents");
} catch {
	// `error` already holds the message — this is just to stop the navigation.
}
```

##### Confirm first

The hook deletes immediately. It has no confirmation of its own, and a delete
button that fires on the first click is a bug waiting to be filed — put an
[AlertDialog](#alertdialog) in front of it, as the example does.

##### After deleting

Nothing else updates itself. The record is gone, so navigate away or refresh the
list — a form still showing a deleted record is worse than an empty screen.

#### useGlideActions

Loads the UI Actions available for a record — the condition- and ACL-filtered set
the platform form would show.

```ts
import { useGlideActions } from "@servicenow/react-components/hooks/useGlideActions";
```

```ts
function useGlideActions(
	table: string,
	sysId: string | null,
	options?: UseGlideActionsOptions,
): UseGlideActionsState;
```

##### When to use

- To render platform actions (Resolve, Assign to me, …) in your own UI.

[NowForm](#nowform) in table mode fetches these itself and weaves
them into the footer between Save and Delete, so you only need the hook for a
bespoke action surface.

##### Basic usage

```tsx
import { Button } from "@servicenow/react-components/Button";
import { useGlideActions } from "@servicenow/react-components/hooks/useGlideActions";

export default function Example({
	sysId,
	encodedRecord,
}: {
	sysId: string;
	/** From the loaded form layout's `meta.encodedRecord`. */
	encodedRecord: string;
}) {
	// The platform's condition- and ACL-filtered action set for this record.
	// Passing `encodedRecord` re-evaluates conditions against unsaved edits, so
	// the buttons change as the user types.
	const { actions, loading, error } = useGlideActions("incident", sysId, {
		encodedRecord,
	});

	if (error) return <p role="alert">{error}</p>;

	return (
		<div style={{ display: "flex", gap: 8 }} aria-busy={loading}>
			{actions?.buttons.map((action) => (
				<Button
					key={action.id}
					title={action.hint}
					variant={
						action.formStyle === "primary"
							? "primary"
							: action.formStyle === "destructive"
								? "danger"
								: "secondary"
					}
					onClick={() => console.log("run", action.actionName)}
				>
					{action.name}
				</Button>
			))}
		</div>
	);
}
```

##### Options and result

###### `UseGlideActionsOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `view` | `string` | No | - | Form view whose action set + ACLs apply. |
| `query` | `string` | No | - | Encoded query, for new-record condition evaluation. |
| `encodedRecord` | `string` | No | - | The record's encoded state (from the form layout's `encodedRecord`). |
| `enabled` | `boolean` | No | - | Skip fetching when false. Defaults to true. |

###### `UseGlideActionsState`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `actions` | `FormActionsResult \| null` | Yes | - |  |
| `loading` | `boolean` | Yes | - |  |
| `error` | `string \| null` | Yes | - |  |
| `reload` | `() => Promise<void>` | Yes | - |  |

`actions` is a `FormActionsResult` — `{ buttons, links, contextMenu }`, each an
array of `FormActionRecord`:

| Field | What it holds |
| --- | --- |
| `id` | The UI Action sys_id — what you POST to run it server-side. |
| `name` | Display label. |
| `actionName` | The verb (`sysverb_update_and_stay`, `resolve_incident`, …). |
| `order` | Sort order within its bucket. |
| `hint` | Tooltip text. |
| `formStyle` | `"primary"`, `"destructive"`, or `null`. Maps cleanly onto [Button](#button) variants. |

##### Conditions re-evaluate as the record changes

Pass `encodedRecord` (from the loaded form's `meta.encodedRecord`) and the hook
re-fetches whenever it changes. That's what makes the action set track unsaved
edits — set the state to Resolved and the Resolve button disappears, the same way
the platform form behaves.

Without it you get the actions for the record as last saved.

##### Filtering out the save verbs

The platform's set includes save/update/insert/delete verbs — including the
workspace `sysverb_ws_*` variants. `NowForm` filters those out, because it
owns Save and Delete itself and would otherwise render duplicate buttons. If you're
building your own bar alongside a form, filter them too:

```ts
const extra = actions?.buttons.filter(
	(a) => !/^sysverb_(ws_)?(update|insert|save|delete)/.test(a.actionName),
);
```

##### Skipping the fetch

`enabled: false` makes the hook inert and clears `actions` — useful while the record
is still loading, or on a screen where actions aren't shown at all.

#### useReferenceLookup

Debounced typeahead search for a reference field.

```ts
import { useReferenceLookup } from "@servicenow/react-components/hooks/useReferenceLookup";
```

```ts
function useReferenceLookup(
	options: UseReferenceLookupOptions,
): UseReferenceLookupResult;
```

##### When to use

- To power a [Typeahead](#typeahead) over a reference field.
- Any time you'd otherwise hand-roll debouncing, request cancellation, and
  reference-qualifier handling.

The package's built-in reference widget uses this, so a schema-driven form already
has it. Reach for the hook when you're writing a custom widget or a picker outside a
form.

##### Basic usage

```tsx
import type { WidgetContext } from "@servicenow/core-components";
import { FieldWrapper } from "@servicenow/react-components/FieldWrapper";
import { useReferenceLookup } from "@servicenow/react-components/hooks/useReferenceLookup";
import { Typeahead } from "@servicenow/react-components/Typeahead";

/**
 * A reference-field widget. The hook debounces the query, cancels in-flight
 * requests, and evaluates the field's reference qualifier against the form's
 * unsaved edits — so a "Department" lookup narrows to the company picked a
 * moment ago, without saving first.
 */
export default function Example({
	ctx,
	table,
	sysId,
	formData,
}: {
	ctx: WidgetContext;
	table: string;
	sysId: string;
	formData: Record<string, unknown>;
}) {
	const { setSearch, options, loading, error } = useReferenceLookup({
		table,
		field: ctx.name,
		sysId,
		schema: ctx.schema,
		formData,
	});

	return (
		<FieldWrapper ctx={ctx}>
			<Typeahead
				valueLabel={ctx.displayValue ?? ""}
				selectedValue={String(ctx.value ?? "")}
				options={options}
				loading={loading}
				error={error}
				onSearch={setSearch}
				onSelect={(option) => ctx.setValue(option.value)}
				onClear={() => ctx.setValue("")}
			/>
		</FieldWrapper>
	);
}
```

##### Options and result

###### `UseReferenceLookupOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | No | - | Parent record table. When absent, the hook is inert. |
| `field` | `string` | Yes | - | Reference field name on that table. |
| `sysId` | `string` | No | - | Parent record sys_id, for reference-qualifier context. |
| `schema` | `JSONSchema7` | Yes | - | Field JSON Schema — source of target table + query params. |
| `formData` | `Record<string, unknown>` | No | - | The form's live field values. Sent to the server as `serializedChanges` so the field's reference qualifier is evaluated against unsaved edits — e.g. a department lookup reflects a company picked moments ago, without saving the record first. |
| `debounceMs` | `number` | No | - | Debounce window in ms. Defaults to 250. |
| `limit` | `number` | No | - | Max rows to fetch. Defaults to 25. |

###### `UseReferenceLookupResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `search` | `string` | Yes | - |  |
| `setSearch` | `(value: string) => void` | Yes | - |  |
| `options` | `ReferenceOption[]` | Yes | - |  |
| `loading` | `boolean` | Yes | - |  |
| `error` | `string \| null` | Yes | - |  |

`options` is a `ReferenceOption[]` — `{ value, label, fields }` — which is already
the shape [Typeahead](#typeahead) wants, so it passes straight through. `fields`
carries any secondary columns the platform surfaced, for a richer `renderOption`.

##### Why `formData` matters

The form's live values are sent to the server as `serializedChanges`, so the
field's reference qualifier is evaluated against **unsaved** edits. A Department
lookup narrows to the Company picked a moment ago, without saving the record first.

Leave `formData` out and qualifiers are evaluated against the record as stored —
which produces a list that looks wrong to anyone mid-edit.

##### Search semantics

The typed query goes to the server verbatim, so ServiceNow's wildcard rules apply:
a leading `*` makes it a "contains" search (`*abel` matches "Abel" anywhere in the
value). Don't pre-process the string — you'd be taking that away from the user.

##### When it stays idle

Without `table` — schema mode, no Glide backing — the hook never calls the server and
returns no options. The typeahead still renders; it just finds nothing. That's the
intended behaviour for a BYO-schema form, not a failure state to guard against.

##### Tuning

`debounceMs` defaults to 250 and `limit` to 25. The defaults suit a reference
picker; raise the debounce for an expensive query, and keep the limit small — a
typeahead is for narrowing, not for browsing.

#### useDataLookup

Recomputes derived fields the way the platform's data-lookup definitions do.

```ts
import { useDataLookup } from "@servicenow/react-components/hooks/useDataLookup";
```

```ts
function useDataLookup(options: UseDataLookupOptions): UseDataLookupResult;
```

##### When to use

- In a hand-built form over a table with data-lookup definitions, so derived fields
  update as the user edits.

The classic case is incident `priority`, computed from `impact` + `urgency`. Without
this, a hand-built form leaves the derived field stale until the record is saved and
the server fixes it — which looks like a bug to the person filling it in.

[NowForm](#nowform) wires this itself, so a schema-driven form
already behaves correctly.

##### Basic usage

```tsx
import { useDataLookup } from "@servicenow/react-components/hooks/useDataLookup";
import { useGlideForm } from "@servicenow/react-components/hooks/useGlideForm";
import { NowForm } from "@servicenow/react-components/NowForm";
import { useState } from "react";

/**
 * Mirrors the platform's data-lookup behaviour in a hand-rolled form: editing
 * `impact` or `urgency` asks the server to recompute `priority`, and cascades
 * are followed server-side.
 */
export default function Example({ sysId }: { sysId: string }) {
	const { form } = useGlideForm("incident", sysId);
	const [data, setData] = useState<Record<string, unknown>>({});
	const [displayValues, setDisplayValues] = useState<Record<string, string>>(
		{},
	);

	const { recompute } = useDataLookup({
		table: "incident",
		sysId,
		fields: form?.dataLookupFields,
		encodedRecord: form?.meta.encodedRecord,
	});

	if (!form) return <p>Loading…</p>;

	return (
		<NowForm
			schema={form.schema}
			ui={form.ui}
			data={data}
			displayValues={displayValues}
			onChange={async (next, change) => {
				setData(next);
				// Returns only the fields that changed, or null when the edited
				// field drives no lookup.
				const updates = await recompute(change.field, next, displayValues);
				if (!updates) return;
				setData((current) => ({ ...current, ...updates.values }));
				setDisplayValues((current) => ({
					...current,
					...updates.displayValues,
				}));
			}}
		/>
	);
}
```

##### Options and result

###### `UseDataLookupOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | No | - | Table being edited. When absent (schema mode), the hook is inert. |
| `sysId` | `string` | No | - | Record sys_id, or omitted for a new record. |
| `fields` | `DataLookupField[]` | No | - | Data-lookup field map from the loaded form (`LoadGlideFormResult`). |
| `encodedRecord` | `string` | No | - | The record's encoded state (form layout `encodedRecord`). |

###### `DataLookupUpdates`

Fields a recompute changed: new raw values and their resolved labels.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `values` | `Record<string, string>` | Yes | - |  |
| `displayValues` | `Record<string, string>` | Yes | - |  |

###### `UseDataLookupResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `recompute` | `(changedField: string, data: Record<string, unknown>, displayValues?: Record<string, string>) => Promise<DataLookupUpdates \| null>` | Yes | - | Recompute derived fields after `changedField` changed. `data` / `displayValues` are the form's current values (post-change). Resolves to the changed fields, or null when nothing applies. |

##### How a recompute goes

Call `recompute(changedField, data, displayValues)` after a field changes, with the
form's values **after** the change. It:

1. Checks whether `changedField` drives any lookup. If not, resolves to `null` — so
   calling it on every change is fine.
2. POSTs the serialized form to the platform's data-lookup endpoint.
3. Follows cascades server-side, round by round: if a recomputed field itself drives
   a lookup, that runs too.
4. Resolves with only the fields that changed, as `{ values, displayValues }`.

Apply both maps — `values` for the stored data, `displayValues` for the labels a
person reads:

```ts
const updates = await recompute(change.field, next, displayValues);
if (updates) {
	setData((d) => ({ ...d, ...updates.values }));
	setDisplayValues((d) => ({ ...d, ...updates.displayValues }));
}
```

##### Where the inputs come from

`fields` and `encodedRecord` both come from a loaded form — `dataLookupFields` and
`meta.encodedRecord` on [`useGlideForm`](#useglideform)'s result. `fields` is
empty for a table with no lookup definitions.

##### When it stays idle

Without `table` — schema mode — the hook is inert and `recompute` always resolves to
`null`. Safe to call unconditionally.

#### useDependentChoices

Keeps a dependent choice field's options in sync with its controlling field.

```ts
import { useDependentChoices } from "@servicenow/react-components/hooks/useDependentChoices";
```

```ts
function useDependentChoices(
	options: UseDependentChoicesOptions,
): UseDependentChoicesResult;
```

##### When to use

- In a custom choice widget for a field scoped by another — `incident.subcategory`
  under `category` being the canonical pair.

The package's built-in select widget uses this already. Reach for the hook when
you're rendering a choice field yourself.

##### Basic usage

```tsx
import type { WidgetContext } from "@servicenow/core-components";
import { FieldWrapper } from "@servicenow/react-components/FieldWrapper";
import { useDependentChoices } from "@servicenow/react-components/hooks/useDependentChoices";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@servicenow/react-components/Select";

/**
 * A choice widget that stays in sync with its controlling field — pick a new
 * `category` and this `subcategory` re-fetches the filtered list, clearing
 * itself if the current value is no longer valid.
 */
export default function Example({
	ctx,
	table,
	sysId,
	formData,
}: {
	ctx: WidgetContext;
	table: string;
	sysId: string;
	formData: Record<string, unknown>;
}) {
	const value = String(ctx.value ?? "");

	const { options, loading } = useDependentChoices({
		schema: ctx.schema,
		field: ctx.name,
		value,
		table,
		sysId,
		formData,
		onClear: () => ctx.setValue(""),
		// Report the live list so validation checks it, not the load-time one.
		onOptionsChange: ctx.setOptions,
	});

	return (
		<FieldWrapper ctx={ctx}>
			<Select value={value} onValueChange={ctx.setValue} disabled={loading}>
				<SelectTrigger>
					<SelectValue placeholder={loading ? "Loading…" : "Choose one"} />
				</SelectTrigger>
				<SelectContent>
					{options.map((option) => (
						<SelectItem key={option.value} value={option.value}>
							{option.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</FieldWrapper>
	);
}
```

##### Options and result

###### `UseDependentChoicesOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - | The choice field's JSON Schema — source of static options + dependency. |
| `field` | `string` | Yes | - | This field's name. |
| `value` | `string` | Yes | - | This field's current value (to detect when it's been invalidated). |
| `table` | `string` | No | - | Parent record table. When absent (schema mode), the hook is inert. |
| `sysId` | `string` | No | - | Parent record sys_id, for dependency context. |
| `formData` | `Record<string, unknown>` | No | - | Live form values — source of the controlling field's current value. |
| `onClear` | `() => void` | No | - | Clear this field's value. Called when the controlling field changes and the current value is no longer one of the refreshed options. |
| `onOptionsChange` | `(options: Option[]) => void` | No | - | Report the effective option list back to the form (`ctx.setOptions`), so validation checks the live, re-fetched set for a dependent field instead of the schema's load-time static one. No-op for a non-dependent field. |

###### `UseDependentChoicesResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `Option[]` | Yes | - | Effective options: the refreshed list when dependent, else the schema's. |
| `loading` | `boolean` | Yes | - | True while a dependent refresh is in flight. |

##### What it does

A dependent choice list ships its initial, already-filtered options in the loaded
schema. Those go stale the moment the controlling field changes. So:

1. The controlling field changes.
2. The hook re-fetches the filtered list from the server.
3. If the field's current value isn't in the new list, it calls `onClear` — matching
   the platform's behaviour, which is to empty a subcategory that no longer belongs
   to the chosen category.

`options` is the effective list: the refreshed one when the field is dependent, the
schema's static one otherwise.

##### `onOptionsChange` and validation

Report the live list back to the form with `ctx.setOptions`:

```ts
onOptionsChange: ctx.setOptions;
```

Without it, validation checks the schema's load-time options and rejects a value
that's perfectly valid for the re-fetched list. It's a no-op for a non-dependent
field, so wire it unconditionally.

##### When it stays idle

For a non-dependent field, or in schema mode with no `table`, the hook never calls
the server: it returns the schema's static options, `loading` stays `false`, and
`onClear` never fires. One code path covers both dependent and plain choice fields.

#### `useDirtyCheck`

```ts
function useDirtyCheck(baseline: Record<string, unknown>, current: Record<string, unknown>): DirtyCheckResult;
```

| Parameter | Type | Description |
|---|---|---|
| `baseline` | `Record<string, unknown>` |  |
| `current` | `Record<string, unknown>` |  |

#### `DirtyCheckResult`

| Property | Type | Description |
|---|---|---|
| `isDirty` | `boolean` | Whether any field differs from the baseline. |
| `dirtyFields` | `string[]` | Names of fields that differ from the baseline (present on either side). |

#### `useFormDirty`

```ts
function useFormDirty(): FormDirtyValue | null;
```

Read the nearest form's dirty state. Returns `null` when there's no form
bound (outside any provider, or before the form has mounted/loaded).

#### `FormDirtyValue`

Whether the nearest form's values differ from its baseline.

| Property | Type | Description |
|---|---|---|
| `isDirty` | `boolean` | Whether any field differs from the record as loaded (table mode) or as
last successfully submitted (schema mode). Read this to gate navigation
— e.g. confirm before running a router transition, or before calling a
consumer's own `onCancel`. |
| `dirtyFields` | `string[]` | Names of the fields that differ from the baseline. |

#### `useBeforeUnload`

```ts
function useBeforeUnload(active: boolean): void;
```

| Parameter | Type | Description |
|---|---|---|
| `active` | `boolean` |  |

### Utilities

#### Widget registry

How a JSON Schema field decides which React component renders it.

```ts
import {
	clearWidgets,
	dispatchWidget,
	registerWidget,
	setFallbackWidget,
} from "@servicenow/react-components/registry";
import { registerDefaultWidgets } from "@servicenow/react-components/widgets";
```

##### When to use

- To render a field type the built-in widgets don't cover.
- To replace a built-in widget across every form in the app.

For a one-off override on a single field, use
[`NowField`](#nowfield)'s `render` prop instead — registering a
widget changes every form.

##### Basic usage

```tsx
import { optionsOf } from "@servicenow/core-components";
import { FieldWrapper } from "@servicenow/react-components/FieldWrapper";
import {
	registerWidget,
	setFallbackWidget,
} from "@servicenow/react-components/registry";
import {
	ToggleGroup,
	ToggleGroupItem,
} from "@servicenow/react-components/Toggle";

// Render choice fields marked `ui:widget: "segmented"` as a toggle group
// instead of a select. `matchUiWidget("segmented")` would do the matching, but
// it ranks 20 — the same as the built-in `ui:widget` widgets. Returning 100
// puts this above every built-in, which is the point of a consumer override.
registerWidget({
	tester: (_schema, ui) => (ui?.["ui:widget"] === "segmented" ? 100 : false),
	widget: (ctx) => (
		<FieldWrapper ctx={ctx}>
			<ToggleGroup
				type="single"
				value={String(ctx.value ?? "")}
				onValueChange={(next) => next && ctx.setValue(next)}
			>
				{optionsOf(ctx.schema).map((option) => (
					<ToggleGroupItem key={option.value} value={option.value}>
						{option.label}
					</ToggleGroupItem>
				))}
			</ToggleGroup>
		</FieldWrapper>
	),
});

// What renders when no tester matches at all. The package ships a fallback
// already; override it to make gaps loud in development.
setFallbackWidget((ctx) => (
	<FieldWrapper ctx={ctx}>
		<em>No widget for {ctx.name}</em>
	</FieldWrapper>
));

export default function Example() {
	// Registration happens at module scope, so there's nothing to render.
	return null;
}
```

##### API

```ts
function registerWidget(entry: WidgetEntry<ReactWidget>): void;
function setFallbackWidget(widget: ReactWidget): void;
function dispatchWidget(schema: JSONSchema7, ui?: UIOptions): ReactWidget;
function clearWidgets(): void;
function registerDefaultWidgets(): void;
```

A `ReactWidget` is just `(ctx: WidgetContext) => ReactNode` — deliberately not a
React component, so a small widget can be an inline function with no ceremony.

A `WidgetEntry` is `{ tester, widget }`. The tester decides whether the widget
applies and how strongly.

##### How dispatch works

For each field, every registered tester runs against the field's schema and UI
options. Each returns a rank (a positive number) or a falsy value. Highest rank
wins; ties go to the most recently registered. With no match at all, the fallback
widget renders.

The built-in ranks:

| Rank | What claims it |
| --- | --- |
| 1 | Generic default — any string. |
| 5 | Type-specific default — boolean, integer. |
| 10 | Format-specific default — date, email. |
| 20 | An explicit `ui:widget` — textarea, radio. |
| 50 | A custom schema keyword — `x-snc-reference`. |
| 100 | Consumer overrides. |

So return **100** from your tester when you mean "this wins". The `matchUiWidget`
helper is convenient but ranks 20, the same as the built-in `ui:widget` widgets —
fine for a new widget name, not enough to displace an existing one.

##### Tester helpers

`@servicenow/core-components` exports the matchers the built-ins use, each returning
a `Tester`:

```ts
matchType("boolean"); // rank 5
matchFormat("date"); // rank 10
matchUiWidget("textarea"); // rank 20
matchKeyword("x-snc-reference"); // rank 50
```

Write the function yourself when you need a different rank or a compound condition.

##### Registration is global and additive

The registry is a single module-level instance, and `registerWidget` appends. Two
consequences:

- Register at module scope, once, before any form renders. Registering inside a
  component body re-registers on every render.
- `registerDefaultWidgets()` is called for you when you import the package entry.
  Calling it again does no harm but appends duplicates — use `clearWidgets()` first
  if you want a pristine catalog.

##### Writing a widget

Render inside [`FieldWrapper`](#fieldwrapper) so the field inherits the form's
label, required marker, hint tooltip, and layout hooks. Reflect `ctx.errors` on your
control so the error state matches the message the form renders:

```tsx
widget: (ctx) => (
	<FieldWrapper ctx={ctx}>
		<Input
			value={String(ctx.value ?? "")}
			invalid={!!ctx.errors?.length}
			readOnly={isReadOnly(ctx)}
			onChange={(event) => ctx.setValue(event.target.value)}
		/>
	</FieldWrapper>
)
```

`WidgetContext` gives you `name`, `schema`, `ui`, `value`, `setValue`,
`displayValue`, `required`, `errors`, and `setOptions`. The helpers in
`@servicenow/core-components` — `labelOf`, `hintOf`, `optionsOf`, `isReadOnly`,
`isDisabled`, `isDisplayMode`, `placeholderOf` — read the schema and UI options so
you don't have to know their precedence rules.

#### cx

Join class names, dropping the falsy ones.

```ts
import { cx } from "@servicenow/react-components/cx";
```

```ts
function cx(...values: ClassValue[]): string;
```

##### When to use

- To build a `className` from conditions, in a custom widget or a component that
  wraps one of ours.

It's exported because every component here uses it, so an app that extends them
doesn't need to add `clsx` for the same few lines.

##### Basic usage

```tsx
import { cx } from "@servicenow/react-components/cx";

type RowProps = {
	selected?: boolean;
	density?: "compact" | "comfortable";
	className?: string;
	children: React.ReactNode;
};

export default function Example({
	selected,
	density,
	className,
	children,
}: RowProps) {
	return (
		<div
			// Falsy values drop out, so `cond && "class"` is the idiom. The
			// caller's `className` goes last, giving it the final word.
			className={cx(
				"app-row",
				selected && "app-row--selected",
				density && `app-row--${density}`,
				className,
			)}
		>
			{children}
		</div>
	);
}
```

##### Types

| Type | Definition | Description |
| --- | --- | --- |
| `ClassValue` | `string \| number \| false \| null \| undefined \| ClassValue[]` | Anything `cx` accepts: a class string, a number, a nested array, or a falsy value to skip — which is what makes `cond && "class"` work inline. |

##### Behaviour

```ts
cx("a", "b");                       // "a b"
cx("a", false && "b", null, "c");   // "a c"
cx(["a", ["b", "c"]]);              // "a b c"
cx("  a  b  ");                     // "a b"   — whitespace normalized
cx("a", "a");                       // "a a"   — no deduplication
```

Falsy values are skipped, which is what makes `cond && "class"` the idiom. Arrays
flatten to any depth. Multi-class strings are safe — the tokens are split and
rejoined.

Put the caller's `className` last, so a consumer can always add to what the
component set:

```tsx
className={cx("ds-badge", `ds-badge--${tone}`, className)}
```

##### What it deliberately isn't

This is the hundred-byte subset of `clsx` the components actually need:

- **No conditional-object syntax.** `cx({ active: isActive })` does not work — the
  object stringifies. Write `isActive && "active"`.
- **No deduplication.** Duplicates are harmless in a `class` attribute.
- **No Tailwind conflict resolution.** It won't drop `p-2` because `p-4` came later;
  that's `tailwind-merge`'s job.

If you need any of those, reach for the real library — this one won't grow into it.
