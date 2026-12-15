# Form API

Source: `src/glide/api.ts` (form-record functions), `src/glide/load.ts`,
`src/glide/errors.ts`, `src/glide/messages.ts`, `src/glide/reference.ts`
(network half)

Everything for reading and writing one record: fetching a form's schema +
layout + data, saving/inserting/updating/deleting, running data lookups,
fetching/executing UI actions, and resolving reference fields — plus what
comes back either way: a write failure (`GlideWriteFailure`) or a business
rule's own message (`readSessionMessages`).

By default requests use `sn-http-request`, whose factory auto-injects
`X-UserToken` from `window.g_ck` against same-origin relative URLs — the
right thing inside a ServiceNow UI page. Off-platform, target a different
instance per call via `RequestOptions.instance`, or app-wide via
`<NowInstanceProvider>` (React) — see [Glide Config](./config.md).

```ts
const result = await loadGlideForm('sys_user', sysId)
// result.schema   — JSONSchema7
// result.ui       — UISchema with .layout.sections populated
// result.data     — typed record values
// result.displayValues — per-field resolved labels
// result.meta     — modCount + auth flags + last error
// result.formMessages / result.fieldMessages — server-pushed UI state
```

`toFormMessages(result)` normalizes the server's own load-time messages
into the shape client validation produces.

## Functions

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/form-api.functions.generated.md) -->
<!-- The below content is automatically added from ./generated/form-api.functions.generated.md -->
### `runDataLookup`

Evaluate a single data-lookup definition against the current form state and return the fields it recomputed (e.g. `priority` from `impact` + `urgency`). POSTs to the platform's `/api/now/ui/datalookup/{sysId}` endpoint — the same call the platform form makes. Returns an empty array when nothing was set.

```ts
function runDataLookup(params: RunDataLookupParams): Promise<DataLookupResult[]>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `params` | `RunDataLookupParams` | Yes | - |  |


### `updateRecord`

Update a record. Still uses the REST GlideRecord endpoint — we'll migrate to a GraphQL mutation in a later PR when we have a sample. A rule that aborts the write surfaces as a `GlideWriteFailure`: `message` is user-safe, and `glideError.detail` keeps the server's own text. The resolved body carries the record as the server stored it, *after* before rules ran, so a recalculated field is reflected without a re-read. It does not tell you a rule discarded a value you submitted — see `saveRecord`. The body also carries any message a rule pushed — read it with `readSessionMessages`, or let `saveRecord` do it.

```ts
function updateRecord(options: UpdateRecordOptions): Promise<unknown>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `UpdateRecordOptions` | Yes | - |  |


### `insertRecord`

Insert a new record. POSTs to the REST GlideRecord collection endpoint (no sys_id). A rejected insert throws a `GlideWriteFailure` (see `updateRecord`). Returns the created record (`record.sys_id` is the new id) *and* what the rules that ran said.

```ts
function insertRecord(options: InsertRecordOptions): Promise<{ record: { sys_id?: string } & Record<string, unknown>; messages: ValidationFormMessage[] }>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `InsertRecordOptions` | Yes | - |  |


### `deleteRecord`

Delete a record. Uses the same REST GlideRecord endpoint as `updateRecord`, with the DELETE verb. Resolves with the response body once the server confirms the delete; a rule that blocks the delete throws a `GlideWriteFailure`, with the rule's own message on `glideError.serverMessages`. A rule can also narrate a delete it allowed — read those off the resolved body with `readSessionMessages`.

```ts
function deleteRecord(options: DeleteRecordOptions): Promise<unknown>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `DeleteRecordOptions` | Yes | - |  |


### `isJournalInternalType`

Dictionary types whose value is stored outside the record's own column.

```ts
function isJournalInternalType(internalType: string \| undefined): boolean;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `internalType` | `string \| undefined` | Yes | - |  |


### `saveRecord`

Save one record and report what the server actually kept. A rejected write (a rule aborting, an ACL denial) throws — see `updateRecord`. A write that succeeded but did not keep every submitted value comes back as `status: 'partial'` with the offending fields, because that case is indistinguishable from a clean save by status alone and would otherwise let a caller close over silently discarded edits. That holds for an insert as much as an update: a before rule fires on both, and the created record comes back echoed the same way. Values a rule set that we never submitted are deliberately not reported here: they aren't errors, and a caller that wants them should re-read the record (which is what the table-mode form does after every save). Pass `""` or `"-1"` for `sysId` to create a new record — this dispatches to `insertRecord` internally; any other value dispatches to `updateRecord`. Prefer this over calling either directly: it's the one place that does the partial-write reconciliation above for both.

```ts
function saveRecord(table: string, sysId: string, payload: Record<string, unknown>, options?: SaveRecordOptions): Promise<SaveRecordResult>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - |  |
| `sysId` | `string` | Yes | - |  |
| `payload` | `Record<string, unknown>` | Yes | - |  |
| `options` | `SaveRecordOptions` | No | `{}` |  |


### `fetchFormActions`

Fetch the UI actions available for a record — the same condition- and ACL-filtered set the platform form renders (Save, Resolve, Delete, …). Tries the platform `uiActions` backend first and transparently falls back to the Lit `getFormActions` shape on instances that expose that one instead. Returns actions grouped into `buttons` / `links` / `contextMenu`. Throws only on a transport error or when *both* backends error.

```ts
function fetchFormActions(variables: FormActionsVariables): Promise<FormActionsResult>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `variables` | `FormActionsVariables` | Yes | - |  |


### `executeFormAction`

Execute a server-side UI action against the current form state. POSTs the serialized record to `/api/now/ui/ui_action/{actionId}` — the same endpoint the platform form uses — so the action's server script (e.g. Resolve) runs with the in-progress edits applied. Returns the server's `operation` + optional redirect; throws when the server reports a failure. The request body uses the `{ name, value, displayValue }` serialization (same as the data-lookup endpoint) — confirmed against a live instance.

```ts
function executeFormAction(params: ExecuteFormActionParams): Promise<ExecuteFormActionResult>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `params` | `ExecuteFormActionParams` | Yes | - |  |


### `toGlideWriteError`

Turn anything thrown by a write call into a `GlideWriteError`. Never throws, and never loses the original value (it's kept on `cause`), so it is safe to call in a `catch` without further guarding.

```ts
function toGlideWriteError(err: unknown): GlideWriteError;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `err` | `unknown` | Yes | - |  |


### `throwGlideWriteError`

Normalize and rethrow. Used by the write helpers in `api.ts` so every failed write surfaces the same shape.

```ts
function throwGlideWriteError(err: unknown): never;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `err` | `unknown` | Yes | - |  |


### `loadGlideForm`

Fetch the schema + layout + record values for a Glide table (and optionally a record). Omit `sysId` to request the empty form layout

```ts
function loadGlideForm(table: string, sysId?: string, options?: LoadGlideFormOptions): Promise<LoadGlideFormResult>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - |  |
| `sysId` | `string` | No | - |  |
| `options` | `LoadGlideFormOptions` | No | `{}` |  |


### `toFormMessages`

Normalize the messages the server attached to a form load into the same shape client validation produces, so an adapter renders both through one path. The record's `lastErrorMessage` comes first (it reports a failure); `formMessages` follow in server order. Empty messages are dropped. > These are **not** business-rule messages. `formMessages` only ever carries > `ScopeConflictMessageEvaluator` output — the platform filters every other > evaluator out of the extension point — so this is usually empty, and is > non-empty mainly for an admin editing a record in another application's > scope. A rule's `gs.addErrorMessage` is not reachable on the read path; it > is reachable on the write path, via `readSessionMessages`.

```ts
function toFormMessages(result: LoadGlideFormResult, options?: ToFormMessagesOptions): ValidationFormMessage[];
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `result` | `LoadGlideFormResult` | Yes | - |  |
| `options` | `ToFormMessagesOptions` | No | `{}` |  |


### `recomputeDataLookups`

Recompute derived fields after `changedField` changed — the platform form's data-lookup behavior (incident `priority` from `impact` + `urgency`). Every definition the field drives is evaluated in turn; if a recomputed field itself drives a lookup, its definitions are queued and run too, each seeing the results so far. A failing definition is skipped, not fatal. Resolves to `null` when no lookup returned a field.

```ts
function recomputeDataLookups(params: RecomputeDataLookupsParams): Promise<DataLookupUpdates \| null>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `params` | `RecomputeDataLookupsParams` | Yes | - |  |


### `stripMessageHtml`

Reduce an HTML fragment to its text content, for a surface that renders these messages as text. Both channels can carry markup: a scope conflict names the application as a link, and a rule may pass markup to `gs.addInfoMessage`. Lossy: an encoded `&lt;d&gt;` decodes to `<d>` and is then stripped as a tag.

```ts
function stripMessageHtml(html: string): string;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `html` | `string` | Yes | - |  |


### `readSessionMessages`

Read the session notifications off a write response, or off the error body of one that failed — same place either way. Anything unrecognized yields `[]`: these messages must never fail the write that carried them.

```ts
function readSessionMessages(payload: unknown): ValidationFormMessage[];
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `payload` | `unknown` | Yes | - |  |


### `getReferenceSelection`

The field's current value, pairing the stored sys_id with its display label. Returns null when there's no value. `displayValue` is the server-resolved label (from the form layout's recordValues).

```ts
function getReferenceSelection(value: unknown, displayValue?: string): ReferenceSelection \| null;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `unknown` | Yes | - |  |
| `displayValue` | `string` | No | - |  |


### `lookupReferences`

Look up reference records matching the typed text. The `chars` value is passed through verbatim so ServiceNow's wildcard semantics are honored — a leading `*` (e.g. `*abel`) performs a "contains" search, otherwise it's "starts with". Returns the matched records mapped to `ReferenceOption`.

```ts
function lookupReferences(options: LookupReferencesOptions): Promise<ReferenceOption[]>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `LookupReferencesOptions` | Yes | - |  |


### `reconcileReferenceDisplay`

Keep a reference field's shown selection in step with its stored value and display value. A new value replaces the selection (labelled by `displayValue`, else the sys_id); an unchanged value picks up a `displayValue` that arrives later, but only to replace a bare sys_id placeholder — never a label the user just picked. Returns `prev` itself when nothing changes.

```ts
function reconcileReferenceDisplay(prev: ReferenceSelection, value: unknown, displayValue: string \| undefined): ReferenceSelection;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `prev` | `ReferenceSelection` | Yes | - |  |
| `value` | `unknown` | Yes | - |  |
| `displayValue` | `string \| undefined` | Yes | - |  |
<!-- The below content is automatically added from ./generated/form-api.functions.generated.md -->
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/form-api.types.generated.md) -->
<!-- The below content is automatically added from ./generated/form-api.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `FormActionStyle` | `'primary' \| 'destructive' \| null` | Visual style hint the platform attaches to a UI action. |
| `GlideWriteErrorKind` | `'business-rule-abort' \| 'acl' \| 'not-found' \| 'validation' \| 'transport' \| 'unknown'` | What kind of failure this was, for callers that branch on it. |
| `SectionRow` | `SectionCell[]` |  |

### `GlideWriteFailure`

An `Error` carrying a normalized `GlideWriteError`, so the write helpers can keep throwing `Error` subclasses (callers, React error boundaries and `instanceof Error` checks all keep working) while the structured detail rides along on `.glideError`. `message` is the user-safe text, not the axios string — that alone fixes the reported symptom for any caller that only ever reads `err.message`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `glideError` | `GlideWriteError` | Yes | - |  |

### `FormQueryVariables`

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - |  |
| `sysId` | `string` | No | - |  |
| `view` | `string` | No | - |  |
| `query` | `string` | No | - |  |
| `parentTable` | `string` | No | - |  |
| `parentRecordSysId` | `string` | No | - |  |
| `expandGlideVars` | `boolean` | No | `true` | Passed through as the Glide GraphQL `expandGlideVars` argument. |
| `skipRelatedListEval` | `boolean` | No | `true` | Passed through as the Glide GraphQL `skipRelatedListEval` argument, which skips evaluating the form's related lists. Set `false` to evaluate them. |

### `SerializedFormField`

One field of the serialized form, as the data-lookup endpoint expects it.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - |  |
| `value` | `string` | Yes | - |  |
| `displayValue` | `string` | Yes | - |  |

### `RunDataLookupParams`

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `definitionSysId` | `string` | Yes | - | The data-lookup definition's sys_id (from `DataLookupField`). |
| `table` | `string` | Yes | - | Table being edited (e.g. `incident`). |
| `sysId` | `string` | No | - | Record sys_id, or omitted/empty for a new record (sent as `-1`). |
| `fields` | `SerializedFormField[]` | Yes | - | The serialized form (see `serializeFormFields`). |
| `encodedRecord` | `string` | No | - | The record's encoded state, from the form layout's `encodedRecord`. |

### `UpdateRecordOptions`

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - |  |
| `sysId` | `string` | Yes | - |  |
| `payload` | `Record<string, unknown>` | Yes | - |  |

### `InsertRecordOptions`

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - |  |
| `payload` | `Record<string, unknown>` | Yes | - |  |

### `DeleteRecordOptions`

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - |  |
| `sysId` | `string` | Yes | - |  |

### `FieldWriteError`

One field the server did not store as submitted. Detected by comparing what we sent against what the write echoed back — the single-record response carries the whole record as stored, *after* before business rules ran, so a rule that quietly replaced a value shows up as a difference. That difference is the only signal for it: the write itself answers `200`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `field` | `string` | Yes | - |  |
| `message` | `string` | Yes | - | Why the value didn't stick, phrased for a user. |
| `value` | `string` | No | - | What the server actually stored. |
| `submitted` | `string` | No | - | What we submitted. |

### `SaveRecordResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `sysId` | `string` | No | - | Set when the save inserted a new record. |
| `status` | `'success' \| 'partial'` | Yes | - | `partial` = the row was written but at least one value was not kept. |
| `fieldErrors` | `FieldWriteError[]` | Yes | - |  |
| `serverValues` | `Record<string, string>` | Yes | - | What the server stored, for the fields that differ from what we sent. |
| `serverMessages` | `ValidationFormMessage[]` | Yes | - | What the rules that ran said, via `gs.addInfoMessage`. Independent of `status` — a rule can narrate a save it allowed. |

### `SaveRecordOptions`

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ignoreFields` | `string[]` | No | - | Fields to leave out of the comparison. Needed for journal fields (`work_notes`, `comments` — dictionary type `journal_input`): a journal write succeeds but the record's column reads back empty, because the text lands in `sys_journal_field` rather than the column. Comparing them would report every journal entry as discarded. Use `isJournalInternalType` against the field's `x-snc-internal-type` to build this list; `<NowForm>` does that from its own schema. Also the escape hatch for any other field the server stores in a different form than it was sent without the value having changed. Numeric and date/time reformatting are handled (see `sameValue`); a field that normalizes some other way — a date submitted in the user's display format, which can't be read without knowing that format — would still show as replaced input, and excluding it here is the fix. |
| `baseline` | `Record<string, unknown>` | No | - | The record as it was loaded, before the user touched it. A form submits every field it holds, not just the edited ones, so without this the comparison also flags values the server legitimately derives — `priority` recalculated from `impact` + `urgency`, say. The user never entered those, so reporting them as discarded input is wrong. Given a baseline, only fields whose submitted value differs from the loaded one are compared. For an insert this is the defaults the blank form loaded, which serve the same purpose. |

### `FormActionRecord`

A single UI action, normalized from the GraphQL response.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `id` | `string` | Yes | - | UI Action sys_id — the id to POST when executing a server action. |
| `name` | `string` | Yes | - | Display label. |
| `actionName` | `string` | Yes | - | Action verb (e.g. `sysverb_update_and_stay`, `resolve_incident`). |
| `order` | `number` | Yes | - | Sort order within its bucket. |
| `hint` | `string` | No | - | Tooltip text. |
| `formStyle` | `FormActionStyle` | Yes | - | `"primary"` / `"destructive"` / `null` (default). |

### `FormActionsResult`

Server-grouped UI actions for a record.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `buttons` | `FormActionRecord[]` | Yes | - |  |
| `links` | `FormActionRecord[]` | Yes | - |  |
| `contextMenu` | `FormActionRecord[]` | Yes | - |  |

### `FormActionsVariables`

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Table to read actions for (e.g. `incident`). |
| `sysId` | `string` | No | - | Record sys_id, or omitted/empty for a new record. |
| `view` | `string` | No | - | Form view whose action set + ACLs apply. |
| `query` | `string` | No | - | Encoded query, for new-record condition evaluation. |
| `encodedRecord` | `string` | No | - | The record's encoded state (from the form layout's `encodedRecord`). |

### `ExecuteFormActionResult`

Result of running a server UI action.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `operation` | `'insert' \| 'update' \| 'delete'` | No | - | What the server did with the record. |
| `record` | `{ sys_id: string; table: string }` | No | - |  |
| `redirect` | `{ type?: string; url?: string; query_params?: Record<string, string>; type_metadata?: { sys_id?: string; table?: string; query?: string } }` | No | - | Present when the action asks the client to navigate elsewhere. |

### `ExecuteFormActionParams`

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `actionId` | `string` | Yes | - | UI Action sys_id (from `id`). |
| `table` | `string` | Yes | - | Table the record belongs to. |
| `sysId` | `string` | No | - | Record sys_id, or omitted/empty for a new record (sent as `-1`). |
| `fields` | `SerializedFormField[]` | Yes | - | The serialized form (see `serializeFormFields`). |
| `encodedRecord` | `string` | No | - | The record's encoded state, from the form layout's `encodedRecord`. |

### `ReferenceDataVariables`

Variables for the reference typeahead. `table` + `field` identify the reference field on the parent record; the server resolves the target table and applies the field's reference qualifier itself.

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Parent record's table (e.g. `sc_req_item`). |
| `field` | `string` | Yes | - | Reference field name on that table (e.g. `watch_list`). |
| `chars` | `string` | Yes | - | Typed search text. A leading `*` triggers a "contains" search. |
| `sysId` | `string` | No | - | Parent record sys_id (for ref-qual context). |
| `limit` | `number` | No | - | Max rows to return. Defaults to 25. |
| `offset` | `number` | No | - |  |
| `ignoreRefQual` | `boolean` | No | - | Skip the field's reference qualifier. Defaults to false. |
| `query` | `string` | No | - | Additional encoded query to AND with the ref qualifier. |
| `referenceKey` | `string` | No | - | Display column key (referenceKey). |
| `overrideReferenceTable` | `string` | No | - | Resolve against a different table than the field's declared target. |
| `sortBy` | `string` | No | - |  |
| `orderByDisplayColumn` | `boolean` | No | `true` | Order results by the reference's display column. Passed through as the Glide GraphQL `orderByDisplayColumn` argument. |
| `serializedChanges` | `string` | No | - | Unsaved field changes on the parent record, serialized. |
| `encodedRecord` | `string` | No | - |  |

### `GlideWriteError`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `kind` | `GlideWriteErrorKind` | Yes | - |  |
| `message` | `string` | Yes | - | Safe to render to an end user. Deliberately free of rule names and sys_ids — see `detail` for those. |
| `detail` | `string` | No | - | The server's raw `detail`, for logs and developer-facing surfaces. |
| `businessRule` | `string` | No | - | Business rule name, when the failure was an abort and named one. |
| `status` | `number` | No | - | HTTP status, when there was one. |
| `serverMessages` | `ValidationFormMessage[]` | No | - | What the rule said for itself, via `gs.addErrorMessage`. Says *why*, where `message` is only our generic fallback. |
| `cause` | `unknown` | Yes | - | The original thrown value, never discarded. |

### `LoadGlideFormResult`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |
| `ui` | `UISchema` | Yes | - |  |
| `data` | `Record<string, unknown>` | Yes | - |  |
| `displayValues` | `Record<string, string>` | Yes | - |  |
| `meta` | `LoadGlideFormMeta` | Yes | - |  |
| `formMessages` | `FormMessage[]` | Yes | - |  |
| `fieldMessages` | `FieldMessage[]` | Yes | - |  |
| `dataLookupFields` | `DataLookupField[]` | Yes | - | Fields driven by data-lookup definitions (e.g. `impact`/`urgency` → `priority`). Empty when the table has none. Feed these to a data-lookup runner to recompute derived fields as the user edits. |
| `actions` | `FormActionsResult \| null` | Yes | - | Platform UI actions (Save, Resolve, …) fetched in the same round-trip as the layout. `null` when the instance doesn't expose the `uiActions` backend — fall back to `fetchFormActions` for those. |

### `LoadGlideFormMeta`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `sysId` | `string` | Yes | - |  |
| `modCount` | `number` | Yes | - | Optimistic-concurrency token. Send back on save to detect write conflicts. |
| `baseTable` | `string` | Yes | - |  |
| `canRead` | `boolean` | Yes | - |  |
| `isValid` | `boolean` | Yes | - |  |
| `lastErrorMessage` | `string` | Yes | - |  |
| `encodedRecord` | `string` | Yes | - | The record's serialized state — pass to data-lookup / reference calls. |

### `LoadGlideFormOptions`

Also accepts every field of `FormQueryVariables` except 'table' \| 'sysId', plus every field of `RequestOptions`.

### `ToFormMessagesOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `stripMarkup` | `boolean` | No | `true` | Reduce each message to its text content. On by default: a scope conflict names the application as an anchor, and a surface rendering text would otherwise show the markup verbatim. |

### `RecomputeDataLookupsParams`

Inputs for `recomputeDataLookups`.

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Table being edited. |
| `sysId` | `string` | No | - | Record sys_id. Omit it for a new record. |
| `fields` | `readonly DataLookupField[] \| undefined` | Yes | - | Data-lookup field map from the loaded form (`LoadGlideFormResult`). |
| `encodedRecord` | `string` | No | - | The record's encoded state (form layout `encodedRecord`). |
| `changedField` | `string` | Yes | - | The field that just changed. |
| `data` | `Record<string, unknown>` | Yes | - | The form's values after the change. |
| `displayValues` | `Record<string, string>` | No | - | The form's display values. |
| `run` | `(params: RunDataLookupParams) => Promise<DataLookupResult[]>` | No | - | Evaluates one definition. Defaults to `runDataLookup`; pass your own to add caching, or to stub the request. |

### `DataLookupUpdates`

Fields a recompute returned: raw values and their resolved labels.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `values` | `Record<string, string>` | Yes | - | Raw value per field name, for every field any lookup returned (changed or not). |
| `displayValues` | `Record<string, string>` | Yes | - | Display value per field name, for the same fields as `values`. |

### `ReferenceSelection`

The currently-stored value of a reference field.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | - | Record sys_id stored on the field. |
| `label` | `string` | Yes | - | Human-readable label (display value), falling back to the sys_id. |

### `ReferenceOption`

A normalized, selectable reference option from a lookup.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | - | Record sys_id — the value stored on the field when chosen. |
| `label` | `string` | Yes | - | Display label (the referenceKey field's value). |
| `fields` | `Record<string, string>` | Yes | - | Secondary columns the platform surfaced, keyed by column name. |

### `LookupReferencesOptions`

Also accepts every field of `RequestOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Parent record table (e.g. `sc_req_item`). |
| `field` | `string` | Yes | - | Reference field name on that table (e.g. `watch_list`). |
| `chars` | `string` | Yes | - | Typed text. A leading `*` makes it a "contains" search. |
| `sysId` | `string` | No | - | Parent record sys_id, for reference-qualifier context. |
| `limit` | `number` | No | - | Max rows. Defaults to 25. |
| `params` | `ReferenceQueryParams` | No | - | Query/filter params, e.g. from `getReferenceQueryParams`. |
| `serializedChanges` | `string` | No | - | The parent record's unsaved field values, serialized as a JSON object of field name → value (see `serializeReferenceChanges`). The server merges these onto the record before evaluating the field's reference qualifier, so dependent references (e.g. a department filtered by the just-picked company) reflect edits that haven't been saved yet. |

### `DataLookupDefinition`

One data-lookup definition (a row in `dl_definition`) that can set fields.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - |  |
| `sysId` | `string` | Yes | - |  |

### `DataLookupField`

A field that participates in data lookups: when `field` changes, each of its `definitions` is evaluated server-side and may set other fields (e.g. a change to `impact` runs the Priority lookup, which sets `priority`).

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `field` | `string` | Yes | - |  |
| `definitions` | `DataLookupDefinition[]` | Yes | - |  |

### `DataLookupResult`

One recomputed field returned by the data-lookup endpoint.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - |  |
| `value` | `string` | Yes | - |  |
| `displayValue` | `string` | Yes | - |  |

### `FormLayout`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `baseTable` | `string` | Yes | - |  |
| `table` | `string` | Yes | - |  |
| `sysId` | `string` | Yes | - |  |
| `isValidRecord` | `boolean` | Yes | - |  |
| `canReadRecord` | `boolean` | Yes | - |  |
| `lastErrorMessage` | `string` | Yes | - |  |
| `encodedRecord` | `string` | Yes | - | The record's serialized state — sent to data-lookup / reference calls. |
| `recordMetadata` | `{ modCount: number }` | Yes | - |  |
| `formMessages` | `FormMessage[]` | Yes | - |  |
| `fieldMessages` | `FieldMessage[]` | Yes | - |  |
| `sectionLayout` | `SectionLayout[]` | Yes | - |  |
| `recordValues` | `RecordValue[]` | Yes | - |  |
| `elementsData` | `ElementData[]` | Yes | - |  |
| `fieldStates` | `FieldState[]` | No | - | Effective per-field UI state (mandatory / readonly / hidden) after the platform applies UI policy, data policy, and form mandatory overrides. This is distinct from the static `dictionary` attributes: a field made mandatory by a UI policy reports `dictionary.isMandatory: false` but `fieldStates[].mandatory: true`. Optional — older instances may omit it. |

### `FieldState`

One field's effective UI state (see `fieldStates`).

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - |  |
| `mandatory` | `boolean` | Yes | - |  |
| `readonly` | `boolean` | Yes | - |  |
| `hidden` | `boolean` | Yes | - |  |

### `FormMessage`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `message` | `string` | Yes | - |  |
| `level` | `string` | Yes | - | `"info"` \| `"warning"` \| `"error"`. Defaults to `"info"` server-side. |

### `FieldMessage`

Per-field debug output (`GlideElement.getDebug()`), keyed by field name. `type` is a free-form producer string, not a severity — `setError` writes `"error"`, `element.debug(msg, type)` writes whatever it's passed.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `elementId` | `string` | Yes | - |  |
| `fieldMessages` | `{ type: string; message: string }[]` | Yes | - |  |

### `SectionLayout`

A section is a list of rows. Each row is a list of "cells", and each cell has a `fields` array (1+ field names rendered in that cell). The default ServiceNow form layout is usually two-column.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `sysId` | `string` | Yes | - |  |
| `caption` | `string` | Yes | - |  |
| `captionDisplay` | `string` | Yes | - |  |
| `rows` | `SectionRow[]` | Yes | - |  |

### `SectionCell`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fields` | `string[]` | Yes | - |  |

### `RecordValue`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - |  |
| `value` | `string` | Yes | - |  |
| `displayValue` | `string` | Yes | - |  |
| `valuesList` | `{ value: string; displayValue: string }[]` | Yes | - | Populated for multi-valued fields (rare in the form context). |

### `ElementData`

Per-field metadata. The `dictionary` block is always present; the type-specific fields (`choices`, `reference`, `maxLength`, etc.) appear depending on the element's runtime type (selected via `... on` spreads in the SDL).

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - |  |
| `dictionary` | `ElementDictionary` | Yes | - |  |
| `choices` | `{ value: string; displayValue: string }[]` | No | - | Choice fields (and sometimes reference fields). |
| `reference` | `string` | No | - | Reference target table — populated for ChoiceElementType + ReferenceElementType. |
| `referenceKey` | `string` | No | - | Reference display field key. |
| `dependent` | `boolean` | No | - | Reference fields: whether this field's reference qualifier depends on another field's value (e.g. a CI filtered by the chosen company). |
| `dependentOnField` | `string` | No | - | Reference fields: the controlling field name `dependent` refers to. |
| `maxLength` | `number` | No | - | Multi-line / value fields. |
| `defaultRows` | `number` | No | - |  |

### `ElementDictionary`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | `string` | Yes | - | Dictionary's `type` field — often matches `internalType` but can differ for compound types. |
| `name` | `string` | Yes | - |  |
| `label` | `string` | Yes | - |  |
| `fieldHint` | `string` | Yes | - |  |
| `canWrite` | `boolean` | Yes | - |  |
| `canRead` | `boolean` | Yes | - |  |
| `canCreate` | `boolean` | Yes | - |  |
| `internalType` | `string` | Yes | - | Authoritative type for widget dispatch (`string`, `boolean`, `integer`, `glide_date_time`, etc.). |
| `isMandatory` | `boolean` | Yes | - |  |
| `sys_readonly` | `boolean` | Yes | - |  |
| `attributes` | `{ name: string; value: string }[]` | Yes | - |  |
| `scope` | `string` | Yes | - |  |
| `schemaTableName` | `string` | Yes | - |  |
| `maxLength` | `number` | Yes | - |  |
| `dependentField` | `string` | No | - | Controlling field this field's options depend on. For dependent choice fields it names the field whose value filters the choice list; for dependent reference fields it backs the reference qualifier. Empty when the field is independent. |
| `dependentTable` | `string` | No | - | For dependent choices, the table the dependent choices are sourced from. |
| `readOnlyOption` | `string` | No | - | Optional — only present on instances whose schema defines it. Omitted when querying an older instance that doesn't support the field. |
<!-- The below content is automatically added from ./generated/form-api.types.generated.md -->
<!-- MARKDOWN-AUTO-DOCS:END -->
