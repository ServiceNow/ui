# Form Model

Source: `src/form/messages.ts`, `src/form/actions.ts`, `src/form/fields.ts`, `src/form/dirty.ts`, `src/form/save.ts`

The framework-neutral model behind a schema-driven form. Pure functions and
small stores, with no DOM, no React and no network calls: the form message
service and its placement rules, the default and platform action bar,
field resolution and overrides, dirty tracking, and turning a save result
into an outcome to report. Each adapter renders from these, so every
framework's form behaves the same way.

## Functions

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/form-model.functions.generated.md) -->
<!-- The below content is automatically added from ./generated/form-model.functions.generated.md -->
### `formActionStyleToVariant`

Map a platform UI Action's style hint (`formStyle`, server-shaped: `"primary" \| "destructive" \| null`) to an `ActionVariant`.

```ts
function formActionStyleToVariant(style: FormActionStyle): ActionVariant;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `style` | `FormActionStyle` | Yes | - |  |


### `toPlatformActions`

Map the server-fetched platform UI Actions (Resolve, etc.) into the form's action model, in platform order. Save/update/delete verbs are dropped — the built-in Save/Delete own those — so this surfaces the table-specific extras. `run` performs one (POST the edits to the UI-action endpoint, then reload).

```ts
function toPlatformActions(buttons: readonly FormActionRecord[] \| undefined, run: (action: FormActionRecord, ctx: FormActionContext) => Promise<void>): FormAction[];
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `buttons` | `readonly FormActionRecord[] \| undefined` | Yes | - |  |
| `run` | `(action: FormActionRecord, ctx: FormActionContext) => Promise<void>` | Yes | - |  |


### `resolveConfirm`

Normalize an action's `confirm` (a plain message string or a `FormActionConfirm`) into the fields the confirmation dialog renders, falling back to the action's own label.

```ts
function resolveConfirm(action: FormAction): ResolvedConfirm;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `action` | `FormAction` | Yes | - |  |


### `fieldsEqual`

The dirty-comparison rule. Date/times compare by `canonicalDateTime` (so the platform's `2026-08-18 11:00:00` and a `datetime-local` widget's `2026-08-18T11:00` are equal), other primitives by `Object.is`, and everything else (arrays, nested objects — e.g. a multi-select's value list) by JSON serialization, so a same-content-different-reference value isn't reported as dirty.

```ts
function fieldsEqual(a: unknown, b: unknown): boolean;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `a` | `unknown` | Yes | - |  |
| `b` | `unknown` | Yes | - |  |


### `diffFields`

Names of the fields that differ between `baseline` and `current` (a key present on either side counts), per `fieldsEqual`.

```ts
function diffFields(baseline: Record<string, unknown>, current: Record<string, unknown>): string[];
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `baseline` | `Record<string, unknown>` | Yes | - |  |
| `current` | `Record<string, unknown>` | Yes | - |  |


### `applyDirtyChanges`

Fold a batch of changed values into a dirty set. Each name is re-checked against the baseline, so a field edited back to its baseline value clears instead of staying dirty. Returns `prev` itself when nothing flipped, so an identity check tells whether anything changed.

```ts
function applyDirtyChanges(prev: DirtySet, baseline: Record<string, unknown>, changes: Record<string, unknown>): DirtySet;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `prev` | `DirtySet` | Yes | - |  |
| `baseline` | `Record<string, unknown>` | Yes | - |  |
| `changes` | `Record<string, unknown>` | Yes | - |  |


### `createDirtyTracker`

Create a `DirtyTracker` whose baseline starts as `baseline`. const dirty = createDirtyTracker(loaded) dirty.markChanged({ [name]: value }) // as each edit lands dirty.rebase(saved) // nothing is dirty now

```ts
function createDirtyTracker(baseline?: Record<string, unknown>): DirtyTracker;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `baseline` | `Record<string, unknown>` | No | `{}` |  |


### `mergeFieldUi`

Merge the resolved UI options for one field. Lower → higher precedence: (a) `base` — the UI Schema's `ui.fields[name]` (b) `overrides.uiOptions` (c) the typed overrides (`widget` / `label` / `placeholder` / …) `ui:options` objects are merged key by key rather than replaced.

```ts
function mergeFieldUi(base: UIOptions \| undefined, overrides: FieldOverrides \| undefined): UIOptions \| undefined;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `base` | `UIOptions \| undefined` | Yes | - |  |
| `overrides` | `FieldOverrides \| undefined` | Yes | - |  |


### `applyFormDefaults`

Layer the form's mode-derived read-only / display state underneath a field's own UI options: each sets a default only when the field hasn't already specified `ui:readonly` / `ui:displaymode`, so per-field settings (and overrides) always win.

```ts
function applyFormDefaults(ui: UIOptions \| undefined, formReadOnly: boolean, formDisplayMode: 'edit' \| 'display'): UIOptions \| undefined;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ui` | `UIOptions \| undefined` | Yes | - |  |
| `formReadOnly` | `boolean` | Yes | - |  |
| `formDisplayMode` | `'edit' \| 'display'` | Yes | - |  |


### `fieldLabel`

The label a user would recognize for a field, for messages that name fields: `ui:title`, then the schema title, then the raw field name.

```ts
function fieldLabel(fields: readonly FieldSpec[], name: string): string;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fields` | `readonly FieldSpec[]` | Yes | - |  |
| `name` | `string` | Yes | - |  |


### `fieldSpecOf`

The `FieldSpec` for one property of an object schema, or `null` when the schema has no property by that name.

```ts
function fieldSpecOf(schema: JSONSchema7, ui: UISchema \| undefined, name: string): FieldSpec \| null;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |
| `ui` | `UISchema \| undefined` | Yes | - |  |
| `name` | `string` | Yes | - |  |


### `resolveFields`

The `FieldSpec`s for an explicit, ordered list of field names — a "selective" form that renders only the fields it names. Names the schema doesn't define are skipped, with a console warning.

```ts
function resolveFields(schema: JSONSchema7, ui: UISchema \| undefined, names: readonly string[]): FieldSpec[];
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - |  |
| `ui` | `UISchema \| undefined` | Yes | - |  |
| `names` | `readonly string[]` | Yes | - |  |


### `pickWidget`

Look a field's widget up in a consumer-supplied map: by its `ui:widget` name when it has one, else by its schema `format`, then its `type`. Own keys only, so a name like `toString` or `__proto__` doesn't pick up an inherited `Object.prototype` member. `undefined` when nothing matches — the adapter then falls back to its built-in widget for `widgetKindOf`.

```ts
function pickWidget(map: Readonly<Record<string, T>> \| undefined, schema: JSONSchema7, ui: UIOptions \| undefined): T \| undefined;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `map` | `Readonly<Record<string, T>> \| undefined` | Yes | - |  |
| `schema` | `JSONSchema7` | Yes | - |  |
| `ui` | `UIOptions \| undefined` | Yes | - |  |


### `publish`

Store `inputs` under `bucket`. `"set"` drops whatever the bucket held first; `"add"` appends to it. `onMessage` runs here rather than at render time, so it fires per published message (not per render) and sees the text as it will be rendered. Callers invoke this inside a state updater, which StrictMode may double-invoke.

```ts
function publish(state: MessagesState, bucket: MessageBucket, inputs: readonly MessageInput[], options?: FormMessageOptions, mode?: 'set' \| 'add'): MessagesState;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `state` | `MessagesState` | Yes | - |  |
| `bucket` | `MessageBucket` | Yes | - |  |
| `inputs` | `readonly MessageInput[]` | Yes | - |  |
| `options` | `FormMessageOptions` | No | `{}` |  |
| `mode` | `'set' \| 'add'` | No | `"add"` |  |


### `removeFrom`

Drop the messages in `bucket` that `match` accepts, keeping the rest.

```ts
function removeFrom(state: MessagesState, bucket: MessageBucket, match: (message: PublishedMessage) => boolean): MessagesState;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `state` | `MessagesState` | Yes | - |  |
| `bucket` | `MessageBucket` | Yes | - |  |
| `match` | `(message: PublishedMessage) => boolean` | Yes | - |  |


### `resolvePlacement`

The placement a message renders in, or `null` when nothing will show it — either because it asked to be hidden, or because no renderer in its bucket's chain is mounted.

```ts
function resolvePlacement(message: PublishedMessage, options: FormMessageOptions, registered: ReadonlySet<MessagePlacement>): MessagePlacement \| null;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `message` | `PublishedMessage` | Yes | - |  |
| `options` | `FormMessageOptions` | Yes | - |  |
| `registered` | `ReadonlySet<MessagePlacement>` | Yes | - |  |


### `wantedPlacement`

The placement a message asks for, before checking whether anything offers it.

```ts
function wantedPlacement(message: PublishedMessage, options: FormMessageOptions): MessagePlacement;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `message` | `PublishedMessage` | Yes | - |  |
| `options` | `FormMessageOptions` | Yes | - |  |


### `unclaimedMessages`

Messages that will never be seen: they asked for a real placement, and nothing in their bucket's chain is mounted. `'hidden'` messages are excluded — those were suppressed on purpose.

```ts
function unclaimedMessages(state: MessagesState, options: FormMessageOptions, registered: ReadonlySet<MessagePlacement>, dismissed: ReadonlySet<number>): PublishedMessage[];
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `state` | `MessagesState` | Yes | - |  |
| `options` | `FormMessageOptions` | Yes | - |  |
| `registered` | `ReadonlySet<MessagePlacement>` | Yes | - |  |
| `dismissed` | `ReadonlySet<number>` | Yes | - |  |


### `partition`

Group every live message by the placement that will render it. Messages come back render-ready: dismissed ones are gone, and `detail` is present only where the options asked for it.

```ts
function partition(state: MessagesState, options: FormMessageOptions, registered: ReadonlySet<MessagePlacement>, dismissed: ReadonlySet<number>): Map<MessagePlacement, PublishedMessage[]>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `state` | `MessagesState` | Yes | - |  |
| `options` | `FormMessageOptions` | Yes | - |  |
| `registered` | `ReadonlySet<MessagePlacement>` | Yes | - |  |
| `dismissed` | `ReadonlySet<number>` | Yes | - |  |


### `createFormMessages`

Create a form's message service. const messages = createFormMessages({ action: { display: "top" } }) messages.register("top") messages.set("action", [{ level: "negative", text: "Blocked." }]) messages.messagesFor("top") // → [{ id: 1, text: "Blocked.", … }]

```ts
function createFormMessages(initialOptions?: FormMessageOptions): FormMessagesService;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `initialOptions` | `FormMessageOptions` | No | `{}` |  |


### `journalFieldsOf`

The journal fields (`work_notes`, `comments`) of an object schema, by their `x-snc-internal-type`. A journal write succeeds but reads back empty — the text lands in `sys_journal_field`, not the record's column — so these belong in `ignoreFields`.

```ts
function journalFieldsOf(schema: JSONSchema7 \| undefined): string[];
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7 \| undefined` | Yes | - |  |


### `groupFieldErrors`

Per-field write errors grouped by field name, ready to merge into a form's inline errors.

```ts
function groupFieldErrors(errors: readonly FieldWriteError[]): Record<string, string[]>;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `errors` | `readonly FieldWriteError[]` | Yes | - |  |


### `toSaveOutcome`

The `SaveOutcome` of a save, or `undefined` when the server kept everything it was sent and said nothing — the common case. Messages count as something to report: a rule can narrate a save it allowed, and that wording is only in this response.

```ts
function toSaveOutcome(result: Pick<SaveRecordResult, 'status' \| 'fieldErrors' \| 'serverMessages'>): SaveOutcome \| undefined;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `result` | `Pick<SaveRecordResult, 'status' \| 'fieldErrors' \| 'serverMessages'>` | Yes | - |  |


### `replacedFieldsMessage`

The caution text for a save whose values a business rule replaced, naming the fields by the labels the user knows them by.

```ts
function replacedFieldsMessage(fields: readonly FieldSpec[], replaced: readonly string[]): string;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fields` | `readonly FieldSpec[]` | Yes | - |  |
| `replaced` | `readonly string[]` | Yes | - |  |


### `resolveStripMarkup`

A message bucket's effective `stripMarkup`: an explicit per-bucket setting always wins; otherwise a form-wide `allowDangerousMarkup` turns stripping off, and `undefined` leaves the bucket's own default.

```ts
function resolveStripMarkup(explicit: boolean \| undefined, allowDangerousMarkup: boolean \| undefined): boolean \| undefined;
```

| Param | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `explicit` | `boolean \| undefined` | Yes | - |  |
| `allowDangerousMarkup` | `boolean \| undefined` | Yes | - |  |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/form-model.types.generated.md) -->
<!-- The below content is automatically added from ./generated/form-model.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `ActionVariant` | `'primary' \| 'secondary' \| 'tertiary' \| 'negative' \| 'bare'` | Visual emphasis of an action. One `primary` per view; `negative` for destructive actions; `bare` for chrome that shouldn't compete with content. Adapters map it onto their own button styles. |
| `FormMode` | `'create' \| 'edit' \| 'readonly' \| 'display'` | The form's mode. `"create"`/`"edit"` render editable fields, `"readonly"` read-only ones, and `"display"` label/value text with no actions. |
| `DirtySet` | `Readonly<Record<string, true>>` | A set of dirty field names, as a record so it's cheap to copy. |
| `MessageBucket` | `'load' \| 'action' \| 'session'` | Which kind of message it is. Selects the options and the default placement. |
| `MessagePlacement` | `'top' \| 'bottom' \| 'actionbar' \| 'toast' \| 'hidden'` | Where a message renders. `'hidden'` means no renderer receives it. |
| `MessageLevel` | `'neutral' \| 'caution' \| 'negative'` | Severity. `negative` renders `role="alert"`; `caution` and `neutral` render `role="status"`. |
| `MessageOperation` | `'load' \| 'validate' \| 'save' \| 'delete' \| 'ui-action'` | What produced a message. Not used to pick a placement: it's the handle `onMessage` matches on. |

### `FormAction`

One footer action — the shape of each entry in `actions.custom` (`NowFormActionsConfig.custom` in the React adapter). - `submit: true` marks the form's primary submit action. It renders as a `type="submit"` button and runs the form's submit pipeline (`actions.submit.onSubmit` then the auto-wired default save); its `onClick` is ignored. At most one action should set this — the built-in Save already does, so a `custom` entry never needs to. - Every other action is a `type="button"` whose `onClick` the form awaits, tracking a per-action busy state and surfacing thrown errors.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | Yes | - | Stable identifier, e.g. `"save"`, `"delete"`, `"cancel"`. |
| `label` | `string` | Yes | - | Button label. |
| `title` | `string` | No | - | Tooltip text (the button's `title` attribute). Not rendered on the submit action. |
| `variant` | `ActionVariant` | No | - | Button variant. Defaults to `"secondary"`, or `"primary"` for the submit action. |
| `submit` | `boolean` | No | - | Marks this as the form's submit action (see type docs). |
| `confirm` | `string \| FormActionConfirm` | No | - | Require confirmation before the handler runs. The form shows an `<AlertDialog>` (not `window.confirm`); the handler runs only if the user confirms. A plain string is used as the dialog body; pass a `FormActionConfirm` for a title + custom button labels. Used for destructive actions like Delete. |
| `hidden` | `(ctx: FormActionContext) => boolean` | No | - | Hide the action for the current form context. |
| `disabled` | `(ctx: FormActionContext) => boolean` | No | - | Disable the action for the current form context. |
| `onClick` | `(ctx: FormActionContext) => void \| Promise<void>` | No | - | Handler, awaited by the form. Ignored for the submit action. |

### `FormActionConfirm`

Rich confirmation for an action (see `confirm`). Rendered in the form's `<AlertDialog>`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | No | - | Dialog heading, naming the action as a statement. Defaults to the action's `label`, else `"Confirm"`. |
| `description` | `string` | No | - | Body text explaining the consequence. |
| `confirmLabel` | `string` | No | - | Confirm button label. Defaults to the action's `label`, else `"Confirm"`. |
| `cancelLabel` | `string` | No | - | Cancel button label. Defaults to `"Cancel"`. |
| `confirmVariant` | `ActionVariant` | No | - | Confirm button variant. Defaults to `"primary"`: the confirm is the dialog's forward action. |

### `FormActionContext`

Live form state handed to every action predicate and handler — what a `custom` action's `onClick`/`hidden`/`disabled` receive.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `Record<string, unknown>` | Yes | - | Current form values. |
| `mode` | `FormMode` | Yes | - | See `FormMode`. |
| `table` | `string` | No | - | Glide table, in table mode only. |
| `sysId` | `string` | No | - | Record sys_id, in table mode only. |
| `reload` | `() => Promise<void>` | Yes | - | Re-fetch the record (table mode). No-op in schema mode. |
| `addMessages` | `(messages: FormActionMessage[]) => void` | Yes | - | Show one or more messages in the form's own message UI — the same placement/dismissal behavior as validation/save/delete messages (default placement: the action bar). Use this to report your action's own outcome (a confirmation, a warning, a custom error) instead of building separate UI for it. Any custom action, platform action or Cancel clears these messages. Any submit replaces them. If you report your own error here, don't also rethrow, or the automatic banner shows too. |

### `FormActionMessage`

One message passed to `addMessages`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `level` | `MessageLevel` | No | `"neutral"` |  |
| `text` | `string` | Yes | - |  |
| `detail` | `string` | No | - | The server's raw diagnostic, shown per `messageOptions.action.showDetail`. |

### `ResolvedConfirm`

An action's `confirm`, normalized into what a confirmation dialog renders.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | Yes | - |  |
| `description` | `string` | No | - |  |
| `confirmLabel` | `string` | Yes | - |  |
| `cancelLabel` | `string` | Yes | - |  |
| `confirmVariant` | `ActionVariant` | Yes | - |  |

### `DirtyState`

The state of a `DirtyTracker`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `isDirty` | `boolean` | Yes | - | Whether any field differs from the baseline. |
| `dirtyFields` | `string[]` | Yes | - | Names of the fields that differ from the baseline. |

### `DirtyTracker`

Incremental dirty tracking, updated as each change lands rather than re-diffed from scratch.

Also accepts every field of `Store`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `markChanged` | `(changes: Record<string, unknown>) => void` | Yes | - | Fold a batch of changed values into the dirty set. |
| `rebase` | `(values: Record<string, unknown>) => void` | Yes | - | Adopt `values` as the new baseline and forget every tracked field — for "the record as just loaded/saved", where nothing is dirty by definition. |

### `FieldOverrides`

The typed per-field overrides an adapter's `<NowField>` carries. Each maps onto one UI Schema key (see `mergeFieldUi`).

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `widget` | `string` | No | - | Force a specific widget (`ui:widget`). |
| `label` | `string` | No | - | Override the field label (`ui:title`). |
| `description` | `string` | No | - | Help text (`ui:description`). |
| `placeholder` | `string` | No | - | Placeholder text (`ui:placeholder`). |
| `readOnly` | `boolean` | No | - | Mark the field read-only (`ui:readonly`). |
| `disabled` | `boolean` | No | - | Disable the field (`ui:disabled`). |
| `rows` | `number` | No | - | Textarea row count (`ui:options.rows`). |
| `uiOptions` | `UIOptions` | No | - | Escape hatch for less-common UI Schema keys. Merged above the base UI options but below the typed overrides. |

### `MessageInput`

A message as published, before the service stamps it.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `operation` | `MessageOperation` | No | - |  |
| `level` | `MessageLevel` | No | `"neutral"` |  |
| `text` | `string` | Yes | - |  |
| `detail` | `string` | No | - | The server's raw diagnostic, shown per `action.showDetail`. |

### `PublishedMessage`

A message as stored and returned: render-ready.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `id` | `number` | Yes | - | Stamped on every publish, never reused — this is what makes dismissal work. |
| `bucket` | `MessageBucket` | Yes | - |  |
| `operation` | `MessageOperation` | No | - |  |
| `level` | `MessageLevel` | Yes | - |  |
| `text` | `string` | Yes | - |  |
| `detail` | `string` | No | - |  |
| `displayOverride` | `MessagePlacement` | No | - | Set by `onMessage`; wins over the bucket's `display` option. |

### `FormMessageEvent`

Passed to `onMessage` once per published message.

Also accepts every field of `PublishedMessage`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `preventDefault` | `() => void` | Yes | - | Drop the message. It is never stored and no renderer sees it. |
| `setDisplay` | `(placement: MessagePlacement) => void` | Yes | - | Send it somewhere other than its bucket's placement. |

### `BucketOptions`

Per-bucket options: where its messages render and whether their markup is stripped.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `display` | `MessagePlacement` | No | - | Where this bucket's messages go. Defaults to the head of its fallback chain. |
| `stripMarkup` | `boolean` | No | - | Reduce message text (and `detail`) to its text content before storing it. Defaults to `true` for `load` and `session`, `false` for `action`. |

### `FormMessageOptions`

Where each kind of form message renders, plus a hook to observe, suppress or retarget each one as it is published.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `load` | `BucketOptions` | No | - |  |
| `action` | `BucketOptions & { showDetail?: boolean }` | No | - |  |
| `session` | `BucketOptions` | No | - |  |
| `onMessage` | `(event: FormMessageEvent) => void` | No | - | Fired as each message is published — not per render. It runs inside a state updater, so StrictMode in development can call it twice; keep it free of side effects. Veto with `preventDefault()`, retarget with `setDisplay()`. |

### `MessagesState`

Every stored message, plus the next id to stamp. Treat as immutable: the functions here return a new state, or the same one when nothing changed.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `messages` | `readonly PublishedMessage[]` | Yes | - |  |
| `nextId` | `number` | Yes | - |  |

### `FormMessagesServiceState`

The state behind a `FormMessagesService`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `messages` | `MessagesState` | Yes | - |  |
| `registered` | `ReadonlySet<MessagePlacement>` | Yes | - | Placements a renderer is mounted for. |
| `dismissed` | `ReadonlySet<number>` | Yes | - | Ids the user dismissed. |
| `display` | `FormMessageOptions` | Yes | - | The placement-relevant options the partition is computed with. |

### `FormMessagesService`

One form's message service. Publishers push with `set` (start a batch) and `add` (contribute to it). Renderers pull with `messagesFor`, naming the placement they offer, and `register` that placement so the service knows what exists.

Also accepts every field of `Store`.


| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `set` | `(bucket: MessageBucket, messages: readonly MessageInput[]) => void` | Yes | - | Start a new batch for this bucket: drop what it held, store these. |
| `add` | `(bucket: MessageBucket, messages: readonly MessageInput[]) => void` | Yes | - | Add to the bucket's current batch. |
| `remove` | `(bucket: MessageBucket, match: (message: PublishedMessage) => boolean) => void` | Yes | - | Drop the messages in a bucket that `match` accepts. For when something invalidates part of what a bucket holds but not all of it; `set(bucket, [])` drops the lot. |
| `dismiss` | `(id: number) => void` | Yes | - | Hide one message. |
| `messagesFor` | `(placement: MessagePlacement) => readonly PublishedMessage[]` | Yes | - | What a renderer offering `placement` should show, ordered oldest-first. The same array until the partition changes. |
| `register` | `(placement: MessagePlacement) => () => void` | Yes | - | Announce that a renderer for `placement` is mounted; returns its cleanup. Resolution falls back to another placement while a placement is unregistered. |
| `setOptions` | `(options: FormMessageOptions) => void` | Yes | - | Replace the options. `stripMarkup` and `onMessage` apply from the next publish on; a change to a placement option re-partitions (and notifies) only when it differs by value. |
| `warnUnclaimed` | `() => void` | Yes | - | `console.warn` once per message that has nowhere to render. Call it once the UI has settled (after renderers had their chance to register), not on every change. |

### `SaveOutcome`

What a form has to show about a save that the server didn't keep in full.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fieldErrors` | `Record<string, string[]>` | Yes | - | Per-field reasons, ready to merge into the inline errors. |
| `replacedFields` | `string[]` | Yes | - | Fields the server stored with a different value than was submitted. |
| `serverMessages` | `ValidationFormMessage[]` | Yes | - | What the rules that ran said, in their own words. |
<!-- MARKDOWN-AUTO-DOCS:END -->
