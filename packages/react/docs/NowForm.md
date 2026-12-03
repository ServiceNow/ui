# NowForm

A form built from a JSON Schema — or, in table mode, from a ServiceNow table.

```ts
import { NowForm } from "@servicenow/ui-react/NowForm";
```

## When to use

- **Table mode** — to render a record form for a Glide table. The form fetches the
  schema, the platform's UI layout, and the record, then saves through the Glide
  record API. This is the reason the package exists.
- **Schema mode** — to render a form from a JSON Schema you supply, owning submit
  yourself. Use it for non-Glide data, or when you need to transform the schema
  first (see [`useGlideForm`](./useGlideForm.md)).

The two are mutually exclusive at the type level: `table` and `schema` can't both
be passed.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/NowForm.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/NowForm.example.tsx -->
```tsx
import { NowField } from "@servicenow/ui-react/NowField";
import { NowForm } from "@servicenow/ui-react/NowForm";

export default function Example() {
	return (
		// Table mode: the form fetches the schema, the UI layout, and the record,
		// then saves through the Glide record API on submit. Nothing else to wire.
		<NowForm
			table="incident"
			sysId="1c741bd70b2322007518478d83673af3"
			actions={{
				submit: {
					label: "Update",
					onSubmit: async (event) => {
						// Runs after the built-in validation passes and before the save.
						if (!event.data.short_description) {
							event.setFieldErrors({
								short_description: ["Give the incident a summary."],
							});
							event.preventDefault();
						}
					},
				},
				onSuccess: (event) => {
					if (event.operation === "delete")
						console.log("navigate back to the list");
				},
			}}
		>
			{/* Children layer overrides on top of the platform layout. */}
			<NowField name="short_description" label="Summary" />
			<NowField name="description" widget="textarea" rows={5} />
		</NowForm>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

Schema mode, for comparison:

```tsx
<NowForm
	schema={schema}
	ui={ui}
	data={data}
	onChange={setData}
	actions={{
		submit: {
			onSubmit: async (event) => {
				await api.save(event.data);
			},
		},
	}}
/>
```

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowForm.props.generated.md) -->
<!-- The below content is automatically added from ./generated/NowForm.props.generated.md -->
### `NowForm`

One of `NowFormTableProps` or `NowFormSchemaProps`, documented below — the two are mutually exclusive.

### `NowFormCommonProps`

Props accepted in both modes.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `selective` | `boolean` | No | `false` | Show only the fields listed in `<NowField>` children, in markup order. |
| `className` | `string` | No | - | Extra class on the form element. |
| `actions` | `NowFormActionsConfig` | No | - | Everything about the footer actions — see `NowFormActionsConfig`. |
| `mode` | `FormMode` | No | `"edit"` | The form's mode: - `"create"` / `"edit"` — normal editable rendering. Drives mode-aware actions (Delete hides in `"create"`, since there's no record yet). `"create"` vs `"edit"` is derived from the sys_id in table mode. - `"readonly"` — every field renders its normal input chrome, disabled (per-field `ui:readonly` / `<NowField readOnly>` still wins). Save and Delete are always hidden, regardless of what's wired; Cancel and any extra actions stay available. - `"display"` — every field renders as flat label/value text (no input chrome, no footer actions at all) — a pure record-view screen. A per-field `ui:displaymode` overrides this for individual fields. |
| `messageOptions` | `FormMessageOptions` | No | - | Where this form's messages render, and how each kind is treated — see `FormMessageOptions`. `onMessage` there is also the hook for observing, suppressing or retargeting any single message. |
| `allowDangerousMarkup` | `boolean` | No | `false` | Keep a message's text (load/session/action) exactly as the server/rule sent it — including any `<b>`/`<a>`-style markup — instead of the default plain-text stripping. A per-bucket `messageOptions.*.stripMarkup` always wins over this. Off (`false`) by default, matching every bucket's existing default. This form always renders message text as plain, auto-escaped React children — never as HTML — so turning this on can't execute a script by itself. It's for keeping the literal markup characters visible (e.g. surfacing a rule's own formatting hints) or for a consumer that reads `message.text` back out via `onMessage`/`messageOptions` and renders it somewhere else. **If that downstream use ever interprets the text as HTML** (e.g. `dangerouslySetInnerHTML`, or piping it into another renderer that does), sanitize it first (e.g. with DOMPurify) — its source can be influenced by user-entered data. Logs a console reminder when enabled. |
| `widgetMap` | `Record<string, ReactWidget>` | No | - | Map a widget name, `format`, or `type` to a widget component for this `<NowForm>` — the way to plug in custom widgets or replace a built-in one. A field with a `ui:widget` (or `<NowField widget>`) looks up that name only; any other field looks up its `format`, then its `type` (e.g. `{ rating: MyRating, boolean: MyToggle, date: MyDatePicker }`). Fields with no match use the built-in widgets. `<NowField render>` still wins. |
| `children` | `React.ReactNode` | No | - | `<NowField>` markers. Only direct-child markers are read; any other children (including a `<NowFormActions>`) are not rendered. |

### `NowFormTableProps`

Table-mode props: the form fetches its own schema, UI, and record for `table` / `sysId` and saves via the Glide record API.

Also accepts every prop of `NowFormCommonProps`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Glide table name. Form fetches schema, UI, and record automatically. |
| `sysId` | `string` | No | - | Record sys_id to load. Omit (or pass `""` / `"-1"`) for a new-record form: the form loads the table's create layout with default values and inserts on save. |
| `onCreated` | `(sysId: string) => void` | No | - | Called after a new record is inserted, with its sys_id — e.g. to navigate to the saved record. Only fires in create mode. |
| `view` | `string` | No | - | Form view (e.g. `"default"`, `"mobile"`, `"esc"`). Wires through to the GraphQL `view` variable on `nowUiForm`. Falls back to the platform default when omitted. |
| `platformActions` | `boolean` | No | `true` | Fetch and render the record's platform UI Actions (Resolve, etc.) — condition/ACL-filtered server-side — alongside the built-in Save/Delete/ Cancel. Set `false` to skip the extra round-trip and show only the built-in actions. |

### `NowFormSchemaProps`

Schema-mode props: the consumer supplies the JSON Schema and data, and owns the submit wiring.

Also accepts every prop of `NowFormCommonProps`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - | JSON Schema describing the fields to render. |
| `ui` | `UISchema` | No | - | UI Schema layered on top: widget choices, labels, order, per-field options. |
| `data` | `Record<string, unknown>` | No | - | Controlled data. If provided, also provide onChange. |
| `defaultData` | `Record<string, unknown>` | No | - | Uncontrolled initial data. |
| `onChange` | `(data: Record<string, unknown>, change: { field: string; value: unknown }) => void` | No | - | Fires on every field edit with the next data and the field that changed. |
| `displayValues` | `Record<string, string>` | No | - | Resolved labels for reference-type fields. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowForm.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NowForm.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `FormOperation` | `'submit' \| 'delete'` | Which operation completed or failed — see `onSuccess`/`onError`. |

### `NowFormActionsConfig`

Everything about the form's footer actions, in one place — the three built-ins, any custom actions alongside them, and what happens after any of them completes. `submit`/`delete`/`cancel` each configure one built-in action without replacing the others — there's no separate "full override" mode. To add a custom action (e.g. "Assign to me") alongside the built-ins, use `custom`; to remove a built-in entirely, set its `hideAction: true`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `submit` | `NowFormSubmitAction` | No | - |  |
| `delete` | `NowFormDeleteAction` | No | - |  |
| `cancel` | `NowFormCancelAction` | No | - |  |
| `custom` | `FormAction[]` | No | - | Custom actions woven in between Save and Delete, alongside the built-ins above. In table mode these render alongside the record's platform UI Actions (Resolve, etc.), not instead of them. |
| `onSuccess` | `(event: FormResultEvent) => void` | No | - | Called after a submit or a delete completes successfully — whether that means the auto-wired default save/delete ran, or the consumer's own `submit.onSubmit`/`delete.onDelete` called `preventDefault()` and handled the write itself. `event.operation` says which. A way to react (toast, navigate, refetch) without writing a custom intercept just to observe success — mirrors `onCreated`, generalized to both operations. Also carries the form's own default follow-up messaging for that success — a save that the server partly rewrote adds a "the server replaced what you entered for…" banner, and a delete rule can push its own message — call `event.preventDefault()` to suppress it if you're presenting the outcome yourself. |
| `onError` | `(event: FormErrorEvent) => void` | No | - | Called after a submit or a delete fails — the custom intercept threw, or the auto-wired default save/delete did. `event.operation` says which, `event.error` is the normalized failure. The form already shows its own negative banner for this; call `event.preventDefault()` to suppress it if you're presenting the error yourself. |
| `hideActions` | `boolean` | No | `false` | Suppress the built-in footer action bar. The actions are still computed and published to the nearest `NowFormProvider`, so you can render them elsewhere (e.g. a header) with `<NowFormActions>`. |

### `NowFormSubmitAction`

Configuration for the built-in submit ("Save"/"Create") action — see `submit`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | No | `"Save" ("Create" in create mode)` |  |
| `variant` | `ButtonVariant` | No | - |  |
| `hideAction` | `boolean` | No | - | Explicit override for whether this action renders. Omit to keep the default: shown whenever a save is wired (`onSubmit` on this action and/or the auto-wired default save in table mode). `true` always suppresses it, regardless of what's wired — native form submission (e.g. pressing Enter in a text field) still runs the save; only the rendered button goes away. |
| `onSubmit` | `(event: NowFormSubmitEvent) => void \| Promise<void>` | No | - | Submit intercept. Receives `{ data, preventDefault, validateField, validateForm, setFieldErrors, setFormMessages }`. The auto-wired default save (Glide, table mode) runs after this resolves UNLESS the consumer calls `preventDefault()`. Omit this to run the default with no intercept. |

### `NowFormSubmitEvent`

Argument passed to a consumer's `actions.submit.onSubmit`. The built-in validation (mandatory + JSON-Schema + data-type) has already passed by the time this runs; the form's default save runs AFTER your handler resolves, UNLESS you call `preventDefault()`. Async handlers are awaited first, so the default never races your code. For custom form-wide validation, do it here: run your checks (optionally reusing the engine via `validateField` / `validateForm`), surface messages with `setFieldErrors` / `setFormMessages`, and `preventDefault()` to stop the save. - Throwing from the handler counts as preventing the default; the thrown error is surfaced as `submitError` on the form. - `preventDefault()` is idempotent. - In schema mode (BYO) there's no default save, so `preventDefault` is a no-op.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `Record<string, unknown>` | Yes | - | Current form values at the moment the user clicked Save. |
| `preventDefault` | `() => void` | Yes | - | Skip the auto-wired default save (Glide save + reload in table mode). No-op in schema mode (BYO — no default). |
| `validateField` | `(name: string) => Promise<string[]>` | Yes | - | Run the validation engine on one field; returns its error messages. Throws `UnknownFieldError` for a name not in this form — a programmer error, not a submit failure. |
| `validateForm` | `() => Promise<ValidationResult>` | Yes | - | Run the validation engine on the whole form. |
| `setFieldErrors` | `(errors: Record<string, string[]>) => void` | Yes | - | Merge field errors into the form's inline error UI — keys not present in `errors` are left untouched, so independent checks can each report their own field without clobbering one another. |
| `setFormMessages` | `(messages: ValidationFormMessage[]) => void` | Yes | - | Append summary messages to the form's error UI (does not replace existing messages from this or an earlier `setFormMessages` call). |

### `UnknownFieldError`

Thrown by `validateField(name)` for a name not in this form. Distinct from `Error` so `handleSubmit` can tell a typo'd field name (programmer error) apart from a real submit failure — it fails loud in dev instead of showing a misleading `submitError` banner to the end user.

### `NowFormDeleteAction`

Configuration for the built-in Delete action — see `delete`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | No | `"Delete"` |  |
| `variant` | `ButtonVariant` | No | - |  |
| `hideAction` | `boolean` | No | - | Explicit override for whether this action renders. - Omit (`undefined`) to keep the default: shown when a delete is wired (`onDelete` and/or the auto-wired default delete in table mode), automatically hidden in create mode (there's no record yet). - `false` forces it to show even in create mode. - `true` always suppresses it, unconditionally. |
| `onDelete` | `(event: DeleteEvent) => void \| Promise<void>` | No | - | Delete intercept. Receives `{ data, preventDefault }`. In table mode the auto-wired Glide delete runs after this resolves unless you call `preventDefault()`. Runs only after the user confirms the built-in "Delete this record" dialog, so don't open a confirmation of your own here (that would confirm twice). Use the intercept to run a soft delete or replace the default entirely. |

### `DeleteEvent`

Argument passed to a consumer's `actions.delete.onDelete`. Mirrors `NowFormSubmitEvent`: the form's default delete (Glide delete in table mode) runs AFTER your handler resolves, UNLESS you call `preventDefault()`. Your handler runs only after the user confirms the built-in "Delete this record" dialog, so don't open a confirmation of your own here (that would confirm twice). Use the intercept to run a soft delete or replace the default entirely.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `Record<string, unknown>` | Yes | - | Current form values at the moment the user clicked Delete. |
| `preventDefault` | `() => void` | Yes | - | Skip the auto-wired default delete. No-op in schema mode. |

### `NowFormCancelAction`

Configuration for the built-in Cancel action — see `cancel`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | No | `"Cancel"` |  |
| `variant` | `ButtonVariant` | No | - |  |
| `hideAction` | `boolean` | No | - | Explicit override for whether this action renders. |
| `onCancel` | `() => void` | No | - | Providing this surfaces the Cancel action. |

### `FormResultEvent`

Passed to `onSuccess`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `operation` | `FormOperation` | Yes | - |  |
| `preventDefault` | `() => void` | Yes | - | Skip the form's own default follow-up messaging for this success. |

### `FormErrorEvent`

Passed to `onError`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `operation` | `FormOperation` | Yes | - |  |
| `error` | `GlideWriteError` | Yes | - | The normalized failure. |
| `preventDefault` | `() => void` | Yes | - | Skip the form's own default negative banner for this failure. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Actions, all in one place

Everything about the footer — Save, Delete, Cancel, custom actions alongside
them, and what happens when any of them completes — lives under one `actions`
prop. Each piece gets its own section below, in this order — Submit, Delete,
Cancel, Custom actions, then the shared `onSuccess`/`onError` pair — but this
is the shape they all fit into together:

```tsx
<NowForm
	table="incident"
	sysId={sysId}
	actions={{
		submit: { label: "Update", onSubmit: async (event) => { /* … */ } },
		delete: { onDelete: async (event) => { /* … */ } },
		cancel: { onCancel: () => navigate("/incidents") },
		custom: [{ name: "assign", label: "Assign to me", onClick: (ctx) => { /* … */ } }],
		onSuccess: (event) => { /* … */ },
		onError: (event) => { /* … */ },
	}}
/>
```

To render this footer somewhere other than the form itself (e.g. an app
header) instead of suppressing it outright, see `hideActions` above and
[`NowFormActions`](./NowFormActions.md).

## Submit

`actions.submit.onSubmit` is an **intercept**, not a replacement. Built-in
validation (mandatory fields, JSON-Schema constraints, data types) has already
passed by the time it runs, and in table mode the default Glide save runs
*after* your handler resolves — unless you call `preventDefault()`.

```tsx
actions={{
	submit: {
		onSubmit: async (event) => {
			const message = await checkAvailability(event.data.username);
			if (message) {
				event.setFieldErrors({ username: [message] });
				event.preventDefault(); // stop the save
			}
		},
	},
}}
```

`preventDefault()` only skips the default save — it doesn't mark the submit as
failed. Once your handler resolves, the form still treats the attempt as a
success: it marks every field clean (resetting dirty state) and fires
`onSuccess({ operation: "submit" })`, even when you set field errors and
prevented the save as above. If `onSuccess` navigates away, check for that case
yourself.

Worth knowing:

- Async handlers are awaited before the default runs, so the default never races
  your code.
- Throwing counts as preventing the default; the error surfaces as the form's
  `submitError`.
- `preventDefault()` is idempotent.
- In schema mode there's no default save, so `preventDefault()` is a no-op.
- Save renders whenever a save is wired (`onSubmit` and/or the auto-wired
  default), except in `mode="readonly"` or `"display"`. Set `hideAction: true` to suppress the button while keeping native
  form submission (e.g. pressing Enter) working.

`NowFormSubmitEvent` also carries `validateField`, `validateForm`, `setFieldErrors`, and
`setFormMessages` — the pieces you need for form-wide validation without
reimplementing the engine. See the Types section above.

## Delete

`actions.delete.onDelete` mirrors `onSubmit`: the default Glide delete runs
after your handler unless you prevent it.

Pressing Delete always opens a built-in confirmation dialog first — titled
"Delete this record", with a fixed "This permanently deletes the record. This
can't be undone." body and a confirm button that uses `delete.label`.
`onDelete` runs only after the user confirms, so don't open a confirmation of
your own from it. Delete renders when a delete is
wired *and* the record exists — auto-hidden in create mode, since there's
nothing to delete yet.

`hideAction` overrides that: `true` always suppresses Delete, `false` forces
it to show even in create mode. In schema mode Delete only appears if you
pass `onDelete`.

## Cancel

`actions.cancel.onCancel` surfaces a Cancel action in the footer. Unlike
Submit and Delete there's no auto-wired default behind it — providing the
handler is what makes the button appear at all:

```tsx
actions={{
	cancel: { onCancel: () => navigate("/incidents") },
}}
```

`hideAction: true` suppresses it even when `onCancel` is provided.

## Custom actions

`actions.custom` adds actions alongside the built-ins — e.g. a platform-style
"Assign to me" button that isn't Save, Delete, or Cancel:

```tsx
actions={{
	custom: [
		{ name: "assign", label: "Assign to me", onClick: (ctx) => assignToMe(ctx.sysId) },
	],
}}
```

Each entry is a [`FormAction`](./NowFormActions.md#formaction) — `name`,
`label`, `title` (tooltip), `variant`, `submit`, `confirm`, `hidden`,
`disabled`, `onClick` — and `onClick`
receives a [`FormActionContext`](./NowFormActions.md#formactioncontext)
(`data`, `mode`, `table`, `sysId`, `reload`, `addMessages`). Its `onClick` is
the whole operation — there's no default that runs after it — so reporting
its own success or failure is yours to do; see
[`NowFormActions`](./NowFormActions.md#reporting-a-custom-actions-own-outcome)
for how. **`onSuccess`/`onError` below don't cover custom actions** — they're
specific to Submit and Delete.

## onSuccess / onError

`submit.onSubmit`/`delete.onDelete` are intercepts that run *before* the
default save/delete; `actions.onSuccess`/`actions.onError` fire *after*
either operation actually finishes, whether or not you provided an intercept
at all — the way `onCreated` already works for a new-record insert,
generalized to both operations and to failures too:

```tsx
<NowForm
	table="incident"
	sysId={sysId}
	actions={{
		onSuccess: (event) => {
			if (event.operation === "delete") navigate("/incidents");
		},
		onError: (event) => toast.error(event.error.message),
	}}
/>
```

- `event.operation` is `"submit"` or `"delete"` — the same two callbacks
  handle both, rather than a completion callback per operation.
- Custom actions aren't covered — an `onClick` has no default that runs after
  it, so it reports its own outcome via `ctx.addMessages` instead; see
  [`NowFormActions`](./NowFormActions.md#reporting-a-custom-actions-own-outcome).
- `onError`'s `event.error` is the normalized `GlideWriteError` — the same
  shape as the form's own `submitError`.
- Both events carry `preventDefault()`. The form already shows its own
  banner for the outcome (a caution for a save the server partly rewrote, a
  negative banner for a failure, whatever a delete rule said) — call it to
  take over presenting that yourself instead of showing both.
- A built-in validation failure (the mandatory/JSON-Schema/data-type checks)
  never reaches either — nothing was actually attempted server-side, and
  that's already surfaced through the usual inline field errors. A
  `preventDefault()` from your own `onSubmit` is different: it still fires
  `onSuccess` (see [Submit](#submit)).

## Fields and overrides

`children` are [`NowField`](./NowField.md) markers. They render nothing
themselves — the form reads their props and layers them over what the schema says:

```tsx
<NowForm table="incident" sysId={sysId}>
	<NowField name="short_description" label="Summary" />
	<NowField name="description" widget="textarea" rows={6} />
</NowForm>
```

With `selective`, the markers become the whole field list, in markup order.
Without it, they're overrides on top of the platform layout.

Only direct-child `<NowField>` markers are read. Any other children — including
a `<NowFormActions>` — are not rendered at all; to put a second action bar next
to the form, place it outside the form under a
[`NowFormProvider`](./NowFormActions.md#why-the-provider-exists).

## Loading (table mode)

Until the schema and record arrive, a table-mode form renders a "Loading…"
notification and no `<form>`. If the load fails it renders a negative
notification reading "Error loading {table}: {error}" instead. Either way
there's no form yet, so `useFormActions()` returns `null` meanwhile.

## Dirty tracking

The form tracks which fields differ from the record as loaded (table mode) or
as last successfully submitted (schema mode), and installs a `beforeunload`
prompt while anything is dirty, so closing or reloading the tab asks first.
In-app router navigation isn't guarded; gate that yourself with
`useFormDirty()`, which returns `{ isDirty, dirtyFields }` for the nearest form
(or `null` when none is bound) under a
[`NowFormProvider`](./NowFormActions.md#why-the-provider-exists).

For forms driven from outside `<NowForm>`, the same pieces are exported from
`@servicenow/ui-react`:

- `useDirtyCheck(baseline, current)` returns `{ isDirty, dirtyFields }` by
  comparing two value objects per key.
- `useBeforeUnload(active: boolean)` installs the browser's unload prompt while
  `active` is true.

## Mode: create, edit, readonly, display

One prop drives all four states — `"readonly"` and `"display"` used to be
separate `readOnly`/`displayMode` props; they're folded into `mode` now:

- `mode="readonly"` keeps the input chrome but blocks editing (every field's
  input renders disabled). A per-field `ui:readonly` (or `<NowField
  readOnly>`) still wins, so individual fields can opt back in. Save and
  Delete are always hidden, whatever `hideAction` says; Cancel and any extra
  actions (custom and platform) stay available if wired.
- `mode="display"` drops the chrome entirely and renders flat label/value
  text instead — the better choice for a pure record-view screen. It also
  removes every form action, not just the footer: there's nothing to submit,
  delete, or cancel when nothing on the form is editable, so an external
  [`NowFormActions`](./NowFormActions.md) reading the same form has nothing
  to render either.
- `mode="create"`/`"edit"` render normally; `"create"` just hides Delete
  (there's no record yet) and defaults the Save label to "Create".

## Accessibility

- The form renders a real `<form>` with an `id`, which is what lets a Save button
  outside it (`form={formId}`) still submit.
- Field labels, required markers, and hint tooltips come from
  [`FieldWrapper`](./FieldWrapper.md). A read-only or display-mode field drops the
  required marker, since it can't be filled in.
- Validation messages render inline per field and as a form-level summary. Each
  field publishes its own `id`/`aria-describedby`/`aria-invalid` (so the label,
  hint, and error region are all wired to the control that has them) —
  [`Input`/`Textarea`/`Select`/`Typeahead`](./FieldWrapper.md#also-exported)
  read it automatically.
- Custom widgets are yours to make accessible. Render inside `FieldWrapper` and it
  handles the label wiring for you; a widget built from a bare native element
  (not one of the four above) still needs `useFieldA11y()` wired by hand.
