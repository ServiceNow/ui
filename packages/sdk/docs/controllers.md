# Controllers

Source: `src/store.ts`, `src/controllers/`

Stateful, framework-neutral controllers. Each one is a store, with
`getState()` returning an immutable snapshot and `subscribe(listener)`
returning an unsubscribe function, plus methods that drive it. An adapter
binds a controller to its own reactivity (React does it with
`useSyncExternalStore`), feeds it inputs with `setInputs` or `setConfig`, and
calls `dispose()` on unmount. After `dispose`, the next `setInputs` starts
the work again.

The request a controller makes (`load`, `save`, `lookup` and so on) can be
injected. It defaults to the real SDK function, and tests replace it.

## Functions

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/controllers.functions.generated.md) -->
<!-- The below content is automatically added from ./generated/controllers.functions.generated.md -->
### `createFormController`

Create a `FormController`.

```ts
function createFormController(initialConfig: FormControllerConfig): FormController;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `initialConfig` | `FormControllerConfig` | Yes | - |  |


### `createListLoader`

Create a `ListLoader`. Nothing loads until the first `setInputs`, so creating one has no side effects. const list = createListLoader() list.subscribe(() => render(list.getState())) list.setInputs({ table: "incident", options: { limit: 20 } })

```ts
function createListLoader(): ListLoader;
```

### `createFormLoader`

Create a `FormLoader`. Nothing loads until the first `setInputs`.

```ts
function createFormLoader(): FormLoader;
```

### `createRecordSubmitter`

Create a `RecordSubmitter`.

```ts
function createRecordSubmitter(initialInputs: RecordSubmitterInputs): RecordSubmitter;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `initialInputs` | `RecordSubmitterInputs` | Yes | - |  |


### `createRecordDeleter`

Create a `RecordDeleter`.

```ts
function createRecordDeleter(initialInputs: RecordDeleterInputs): RecordDeleter;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `initialInputs` | `RecordDeleterInputs` | Yes | - |  |


### `createFormActionsLoader`

Create a `FormActionsLoader`. Nothing loads until the first `setInputs`.

```ts
function createFormActionsLoader(): FormActionsLoader;
```

### `createReferenceLookup`

Create a `ReferenceLookup`. const lookup = createReferenceLookup({ table: "incident", field: "caller_id", params: getReferenceQueryParams(schema), }) lookup.subscribe(() => render(lookup.getState())) lookup.setSearch("abel")

```ts
function createReferenceLookup(initialInputs: ReferenceLookupInputs): ReferenceLookup;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `initialInputs` | `ReferenceLookupInputs` | Yes | - |  |


### `createStore`

Create a `WritableStore` holding `initial`.

```ts
function createStore(initial: S): WritableStore<S>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `initial` | `S` | Yes | - |  |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/controllers.types.generated.md) -->
<!-- The below content is automatically added from ./generated/controllers.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `FormOperation` | `'submit' \| 'delete'` | Which pipeline finished. |
| `SubmitStatus` | `'idle' \| 'saving' \| 'error'` | A save's status. `"error"` lasts until the next save. |
| `DeleteStatus` | `'idle' \| 'deleting' \| 'error'` | A delete's status. `"error"` lasts until the next delete. |

### `UnknownFieldError`

Thrown by `validateField(name)` for a name not in the form. Distinct from `Error` so the submit pipeline can tell a typo'd field name (programmer error) apart from a real submit failure — it fails loud in dev instead of showing a misleading banner to the end user.

### `FormSubmitEvent`

Passed to a form's `onSubmit` intercept.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `Record<string, unknown>` | Yes | - | Current form values at the moment the user clicked Save. |
| `preventDefault` | `() => void` | Yes | - | Skip the auto-wired default save (Glide save + reload in table mode). No-op in schema mode (BYO — no default). |
| `validateField` | `(name: string) => Promise<string[]>` | Yes | - | Run the validation engine on one field; returns its error messages. Throws `UnknownFieldError` for a name not in this form — a programmer error, not a submit failure. |
| `validateForm` | `() => Promise<ValidationResult>` | Yes | - | Run the validation engine on the whole form. |
| `setFieldErrors` | `(errors: Record<string, string[]>) => void` | Yes | - | Merge field errors into the form's inline error UI — keys not present in `errors` are left untouched, so independent checks can each report their own field without clobbering one another. |
| `setFormMessages` | `(messages: ValidationFormMessage[]) => void` | Yes | - | Append summary messages to the form's error UI (does not replace existing messages from this or an earlier `setFormMessages` call). |

### `FormDeleteEvent`

Passed to a form's `onDelete` intercept.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `Record<string, unknown>` | Yes | - | Current form values at the moment the user clicked Delete. |
| `preventDefault` | `() => void` | Yes | - | Skip the auto-wired default delete. No-op in schema mode. |

### `FormResultEvent`

Passed to a form's `onSuccess`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `operation` | `FormOperation` | Yes | - | `"submit"` or `"delete"`. |
| `preventDefault` | `() => void` | Yes | - | Skip the form's own default follow-up messaging for this success. |

### `FormErrorEvent`

Passed to a form's `onError`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `operation` | `FormOperation` | Yes | - | `"submit"` or `"delete"`. |
| `error` | `GlideWriteError` | Yes | - | The normalized failure. |
| `preventDefault` | `() => void` | Yes | - | Skip the form's own default negative banner for this failure. |

### `FormControllerConfig`

Everything the `FormController` reads at the moment the user acts. Replaced wholesale on every render with `setConfig`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `messages` | `Pick<FormMessagesService, 'set' \| 'add' \| 'remove'>` | Yes | - | The form's message service; the controller publishes into it. |
| `data` | `Record<string, unknown>` | Yes | - | The form's current values. |
| `fields` | `FieldSpec[]` | Yes | - | The fields as validation should see them: the same effective UI as rendering, so a field rendered read-only is never validated as editable. |
| `engine` | `ValidationEngine` | Yes | - | The validation engine. |
| `onSubmit` | `(event: FormSubmitEvent) => void \| Promise<void>` | No | - | The consumer's submit intercept, awaited before the default save. |
| `defaultSave` | `(data: Record<string, unknown>) => Promise<SaveOutcome \| undefined>` | No | - | The auto-wired save, run unless `onSubmit` prevented it. |
| `onDelete` | `(event: FormDeleteEvent) => void \| Promise<void>` | No | - | The consumer's delete intercept, awaited before the default delete. |
| `defaultDelete` | `() => Promise<ValidationFormMessage[]>` | No | - | The auto-wired delete; resolves with what the rules that ran said. |
| `onSuccess` | `(event: FormResultEvent) => void` | No | - | Fires after a submit or delete succeeds. |
| `onError` | `(event: FormErrorEvent) => void` | No | - | Fires after a submit or delete fails. |
| `onSaved` | `(data: Record<string, unknown>) => void` | No | - | Called with the submitted values once a save succeeded (rebase dirty state). |

### `FormControllerState`

The state of a `FormController`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fieldErrors` | `Record<string, string[]>` | Yes | - | Inline field errors from the last submit attempt, by field name. |
| `submitting` | `boolean` | Yes | - | True while a submit runs. |
| `submitError` | `GlideWriteError \| null` | Yes | - | The last submit's normalized failure. Cleared when a submit starts. |
| `busyAction` | `string \| null` | Yes | - | The `name` of the action running now, or `null`. |

### `FormController`

A form's submit, delete and action pipelines.

Also accepts every field of `Store`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `setConfig` | `(config: FormControllerConfig) => void` | Yes | - | Replace the config. Notifies nobody — safe to call while rendering. |
| `hasSubmit` | `() => boolean` | Yes | - | Whether the config wires a save (an `onSubmit` or a `defaultSave`). |
| `hasDelete` | `() => boolean` | Yes | - | Whether the config wires a delete (an `onDelete` or a `defaultDelete`). |
| `noteEdit` | `(name: string) => void` | Yes | - | Call as each edit lands. Clears the field's own stale errors; once the last one is gone, also drops the validation summary and any consumer `setFormMessages` — not what a save, delete or UI action reported. |
| `submit` | `() => Promise<void>` | Yes | - | Run the submit pipeline: validate, then `onSubmit`, then the default save unless prevented, then `onSuccess` / `onError`. Resolves when it's done; a failure is reported, not thrown (an `UnknownFieldError` is). |
| `deleteRecord` | `() => Promise<void>` | Yes | - | Run the delete pipeline. Reports a failure rather than throwing. |
| `executeAction` | `(action: FormAction, ctx: FormActionContext) => Promise<void>` | Yes | - | Run one action's `onClick` with `ctx`, tracking `busyAction` and reporting a throw. Clears what the previous run of an action left first. |
| `validateField` | `(name: string) => Promise<string[]>` | Yes | - | Validate one field by name (throws `UnknownFieldError`). |
| `mergeFieldErrors` | `(errors: Record<string, string[]>) => void` | Yes | - | Merge field errors into the inline errors. |
| `addActionMessages` | `(messages: FormActionMessage[]) => void` | Yes | - | Publish an action's own messages (`FormActionContext.addMessages`). |

### `ListLoaderInputs`

What a `ListLoader` loads.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Glide table name. |
| `options` | `Omit<LoadGlideListOptions, 'instance'>` | No | - | Paging, sorting, filtering, grouping. Compared by value. |
| `instance` | `InstanceOptions` | No | - | Target instance. |
| `load` | `(table: string, options: LoadGlideListOptions) => Promise<LoadGlideListResult>` | No | - | Loads one page. Defaults to `loadGlideList`; pass your own to add caching, or to stub the request. |

### `ListLoaderState`

The state of a `ListLoader`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `records` | `ListRecord[] \| null` | Yes | - | The current page of rows. `null` until the first response. Kept during a refetch and after a failed refetch. |
| `total` | `number \| undefined` | Yes | - | Total matching rows, or `undefined` when the platform returns no count. |
| `columns` | `ListColumn[]` | Yes | - | Column metadata from the resolved list layout. |
| `tableLabel` | `string` | Yes | - | The table's label (e.g. "Incident"). |
| `defaultSort` | `ListSort \| undefined` | Yes | - | The sort the platform applied (its default when none was requested). |
| `groups` | `ListGroup[]` | No | - | Server-computed group buckets, when the `groupBy` option was set. |
| `groupCount` | `number` | No | - | Total number of groups across all pages (when grouped). |
| `loading` | `boolean` | Yes | - | True from the start until a response settles, and during every refetch. |
| `error` | `string \| null` | Yes | - | The last load failure, as a message string. Cleared when a load starts. |

### `ListLoader`

Loads a page of records, re-loading whenever its inputs change.

Also accepts every field of `Store`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `setInputs` | `(inputs: ListLoaderInputs) => void` | Yes | - | Replace the inputs, loading when they differ from the last load's (or on the first call). Options compare by value, so an equal object is a no-op. |
| `refetch` | `() => void` | Yes | - | Re-run the last load with the same inputs. |
| `dispose` | `() => void` | Yes | - | Drop the answer of any load in flight. The next `setInputs` loads again, whatever its inputs. |

### `FormLoaderInputs`

What a `FormLoader` loads.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Glide table name. |
| `sysId` | `string \| null` | No | - | Record sys_id. `null`/omitted requests the layout with an empty sys_id; pass `"-1"` for a new record's create layout and defaults. |
| `options` | `Omit<LoadGlideFormOptions, 'instance'>` | No | - | View, query, parent context… Compared by value. |
| `instance` | `InstanceOptions` | No | - | Target instance. |
| `load` | `(table: string, sysId: string \| undefined, options: LoadGlideFormOptions) => Promise<LoadGlideFormResult>` | No | - | Loads the form. Defaults to `loadGlideForm`; pass your own to add caching, or to stub the request. |

### `FormLoaderState`

The state of a `FormLoader`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `form` | `LoadGlideFormResult \| null` | Yes | - | The loaded record. `null` until the first load succeeds, and again while new inputs load. |
| `error` | `string \| null` | Yes | - | The last load or reload failure's message. |

### `FormLoader`

Loads a record's schema, layout and values, re-loading whenever its inputs change.

Also accepts every field of `Store`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `setInputs` | `(inputs: FormLoaderInputs) => void` | Yes | - | Replace the inputs, loading when they differ (or on the first call). |
| `reload` | `() => Promise<void>` | Yes | - | Re-fetch the record and replace `form` in place; the current `form` stays meanwhile. Never rejects: a failure sets `error`. |
| `dispose` | `() => void` | Yes | - | Drop the answer of any load in flight; the next `setInputs` loads again. |

### `RecordSubmitterInputs`

What a `RecordSubmitter` saves to, and how it judges a partial save.

Also accepts 'ignoreFields' \| 'baseline' of `SaveRecordOptions`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Glide table name. |
| `sysId` | `string` | Yes | - | Record sys_id; `""` or `"-1"` inserts a new record. |
| `instance` | `InstanceOptions` | No | - | Target instance. |
| `save` | `(table: string, sysId: string, payload: Record<string, unknown>, options: SaveRecordOptions) => Promise<SaveRecordResult>` | No | - | Saves one record. Defaults to `saveRecord`; pass your own to stub the request. |

### `RecordSubmitterState`

The state of a `RecordSubmitter`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `status` | `SubmitStatus` | Yes | - |  |
| `error` | `GlideWriteError \| null` | Yes | - | The last failure: show `error.message`, branch on `error.kind`, and prefer `error.serverMessages` when a rule explained the refusal itself. |

### `SubmitResult`

The result of a save.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `sysId` | `string` | No | - | The new record's sys_id, on insert. Absent on update. |
| `status` | `'success' \| 'partial'` | Yes | - | `'partial'` when the server didn't keep every submitted value. |
| `fieldErrors` | `Record<string, string[]>` | Yes | - | Per-field reasons, keyed by field name, ready to merge into inline errors. |
| `fieldWriteErrors` | `FieldWriteError[]` | Yes | - | The same reasons with their full detail (submitted vs. stored value). |
| `serverValues` | `Record<string, string>` | Yes | - | Stored values for the fields the server changed. |
| `serverMessages` | `ValidationFormMessage[]` | Yes | - | What the rules that ran said, via `gs.addInfoMessage`. Not a failure signal: a rule may narrate a save it allowed. |

### `RecordSubmitter`

Saves a record. A save can end three ways: **rejected** (a business rule aborted it or an ACL denied it — `submit` throws and `error` holds the normalized `GlideWriteError`), **partial** (written, but the server didn't keep every value — `status: "partial"` with per-field reasons), or **success**.

Also accepts every field of `Store`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `setInputs` | `(inputs: RecordSubmitterInputs) => void` | Yes | - | Replace the inputs. Takes effect from the next `submit`, and notifies nobody — safe to call while rendering. |
| `submit` | `(data: Record<string, unknown>) => Promise<SubmitResult>` | Yes | - | Insert or update the record. Rejects after setting `error`. |

### `RecordDeleterInputs`

What a `RecordDeleter` deletes.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - |  |
| `sysId` | `string` | Yes | - |  |
| `instance` | `InstanceOptions` | No | - |  |
| `remove` | `(options: DeleteRecordOptions) => Promise<unknown>` | No | - | Deletes one record. Defaults to `deleteRecord`; pass your own to stub the request. |

### `RecordDeleterState`

The state of a `RecordDeleter`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `status` | `DeleteStatus` | Yes | - |  |
| `error` | `GlideWriteError \| null` | Yes | - | The last failure, normalized. |

### `RecordDeleter`

Deletes a record. A business rule can block a delete just as it can block a save, so `error` carries the normalized `GlideWriteError`.

Also accepts every field of `Store`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `setInputs` | `(inputs: RecordDeleterInputs) => void` | Yes | - | Replace the inputs, from the next `remove` on. Notifies nobody. |
| `remove` | `() => Promise<ValidationFormMessage[]>` | Yes | - | Delete the record. Resolves with what the rules that ran said (`[]` when they said nothing) — the record is gone, so nothing else carries it. Rejects after setting `error`. |

### `FormActionsLoaderInputs`

What a `FormActionsLoader` loads.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - |  |
| `sysId` | `string \| null` | No | - | Record sys_id; `null`/omitted for none. |
| `view` | `string` | No | - | Form view whose action set + ACLs apply. |
| `query` | `string` | No | - | Encoded query, for new-record condition evaluation. |
| `encodedRecord` | `string` | No | - | The record's encoded state (the form layout's `encodedRecord`). A change re-loads, so action conditions re-evaluate after a save. |
| `enabled` | `boolean` | No | - | `false` skips loading and clears `actions`. Defaults to `true`. |
| `instance` | `InstanceOptions` | No | - |  |
| `fetch` | `(variables: FormActionsVariables) => Promise<FormActionsResult>` | No | - | Loads the action set. Defaults to `fetchFormActions`; pass your own to stub the request. |

### `FormActionsLoaderState`

The state of a `FormActionsLoader`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `actions` | `FormActionsResult \| null` | Yes | - | The action set. `null` until the first successful response and while disabled. Kept during a refetch. |
| `loading` | `boolean` | Yes | - | True while a load is in flight. |
| `error` | `string \| null` | Yes | - | The last failure's message. |

### `FormActionsLoader`

Loads the UI actions available for a record — the condition- and ACL-filtered set the platform form renders.

Also accepts every field of `Store`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `setInputs` | `(inputs: FormActionsLoaderInputs) => void` | Yes | - | Replace the inputs, loading when they differ (or on the first call). |
| `reload` | `() => Promise<void>` | Yes | - | Re-load. Never rejects: a failure sets `error`. |
| `dispose` | `() => void` | Yes | - | Drop the answer of any load in flight; the next `setInputs` loads again. |

### `ReferenceLookupInputs`

What a `ReferenceLookup` searches with, besides the typed text.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | No | - | Parent record table. When absent, the lookup is inert. |
| `field` | `string` | Yes | - | Reference field name on that table. |
| `sysId` | `string` | No | - | Parent record sys_id, for reference-qualifier context. |
| `params` | `ReferenceQueryParams` | No | - | Query params, from `getReferenceQueryParams` on the field schema. |
| `serializedChanges` | `string` | No | - | The form's live values, from `serializeReferenceChanges`, so the reference qualifier sees unsaved edits. |
| `limit` | `number` | No | - | Max rows to fetch. When unset, the server request uses 25. |
| `debounceMs` | `number` | No | - | Debounce window in ms. Defaults to 250. |
| `instance` | `InstanceOptions` | No | - | Target instance. |
| `lookup` | `(options: LookupReferencesOptions) => Promise<ReferenceOption[]>` | No | - | Runs one search. Defaults to `lookupReferences`; pass your own to add caching, or to stub the request. |

### `ReferenceLookupState`

The state of a `ReferenceLookup`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `search` | `string` | Yes | - | The current query text. |
| `options` | `ReferenceOption[]` | Yes | - | Matches from the latest settled request. |
| `loading` | `boolean` | Yes | - | True from a non-blank search until the latest request settles. |
| `error` | `string \| null` | Yes | - | The latest request's error message, or `null`. |

### `ReferenceLookup`

A reference-field typeahead. A leading `*` in the search (e.g. `*abel`) is a "contains" search.

Also accepts every field of `Store`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `setSearch` | `(value: string) => void` | Yes | - | Set the query. A blank value clears `options` without a request. |
| `setInputs` | `(inputs: ReferenceLookupInputs) => void` | Yes | - | Replace the inputs. A change to any of them re-runs a pending search; an equal set (by value, `instance` and `lookup` by identity) is a no-op. |
| `dispose` | `() => void` | Yes | - | Cancel any pending request. The lookup stays usable: the next `setInputs` re-runs the current search. |

### `Store`

Read-only view of a controller's state.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `getState` | `() => S` | Yes | - | The current state. The same object until something changes. |
| `subscribe` | `(listener: () => void) => () => void` | Yes | - | Call `listener` after every state change. Returns the unsubscribe function. |

### `WritableStore`

A `Store` its owner can also write to. Controllers use one internally and hand out only the read side.

Also accepts every field of `Store`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `setState` | `(next: S \| (prev: S) => S) => void` | Yes | - | Replace the state — with `next`, or with what `next(prev)` returns. Listeners run only when the new state is a different object. |
<!-- MARKDOWN-AUTO-DOCS:END -->
