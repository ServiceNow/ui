# NowForm (/ui/pr-preview/pr-150/docs/react/components/now-form)

The root element is a `<form>`.

```ts
import { NowForm } from "@servicenow/ui-react/NowForm";
```

A `NowInstanceProvider` imported from the root barrel does not reach this subpath entry. Import the provider and `NowForm` together from `@servicenow/ui-react`. See [import paths](/ui/pr-preview/pr-150/docs/react/import-paths).

## When to use [#when-to-use]

- **Table mode:** you want a record form for a Glide table (a ServiceNow database table). The form loads the schema, the platform's form layout and the record, then saves through the Glide record API.
- **Schema mode:** the data doesn't come from Glide, or you need to change the schema before rendering. You supply `schema` and data, and you own the save.

Alternatives:

- To transform a Glide schema first, load it with [`useGlideForm`](/ui/pr-preview/pr-150/docs/react/components/now-form/hooks/use-glide-form) and pass the result to schema mode.
- To write fully custom form markup, use [`useGlideForm`](/ui/pr-preview/pr-150/docs/react/components/now-form/hooks/use-glide-form), [`useGlideSubmit`](/ui/pr-preview/pr-150/docs/react/components/now-form/hooks/use-glide-submit) and [`useGlideDelete`](/ui/pr-preview/pr-150/docs/react/components/now-form/hooks/use-glide-delete) directly.
- To show the action bar in a header, add [`NowFormActions`](/ui/pr-preview/pr-150/docs/react/components/now-form/now-form-actions) next to the form.

## Basic usage [#basic-usage]

<ComponentPreview template="incident-form">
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

export function CreateExample() {
	return (
		// Create mode: no sysId, so the form loads the table's create layout and
		// inserts on save. `defaultData` prefills fields on top of the layout's
		// own defaults — including ones not on the view, like `cmdb_ci` here,
		// which are still sent with the insert.
		<NowForm
			table="incident"
			defaultData={{
				short_description: "Expense report page won't load",
				cmdb_ci: "27d32778c0a8000b00db970eeaa60f16",
			}}
			onCreated={(sysId) => console.log(`created incident ${sysId}`)}
		/>
	);
}
```
</ComponentPreview>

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

## Props [#props]

### `NowForm` [#nowform]

One of `NowFormTableProps` or `NowFormSchemaProps`, documented below — the two are mutually exclusive.

### `NowFormCommonProps` [#nowformcommonprops]

Props accepted in both modes.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `selective` | `boolean` | No | `false` | Show only the fields listed in `<NowField>` children, in markup order. |
| `className` | `string` | No | - | Extra class on the `<form>` element. |
| `actions` | `NowFormActionsConfig` | No | - | Everything about the footer actions — see `NowFormActionsConfig`. |
| `mode` | `FormMode` | No | `"edit" (table mode: derived from `sysId`)` | The form's mode: - `"create"` / `"edit"`: editable. `"create"` hides Delete. - `"readonly"`: read-only fields. Save and Delete are hidden. - `"display"`: label/value text and no actions. |
| `messageOptions` | `FormMessageOptions` | No | - | Where this form's messages render, and how each kind is treated — see `FormMessageOptions`. `onMessage` there is also the hook for observing, suppressing or retargeting any single message. |
| `allowDangerousMarkup` | `boolean` | No | `false` | Keep a message's text (load/session/action) exactly as the server/rule sent it, including any `<b>`/`<a>`-style markup. A per-bucket `messageOptions.*.stripMarkup` wins over this prop. This form always renders message text as plain, auto-escaped React children — never as HTML — so turning this on can't execute a script by itself. It's for keeping the literal markup characters visible (e.g. surfacing a rule's own formatting hints) or for a consumer that reads `message.text` back out via `onMessage`/`messageOptions` and renders it somewhere else. **If that downstream use ever interprets the text as HTML** (e.g. `dangerouslySetInnerHTML`, or piping it into another renderer that does), sanitize it first (e.g. with DOMPurify) — its source can be influenced by user-entered data. Logs a console reminder when enabled. |
| `widgetMap` | `Record<string, ReactWidget>` | No | - | Map a widget name, `format`, or `type` to a widget component for this `<NowForm>` — the way to plug in custom widgets or replace a built-in one. A field with a `ui:widget` (or `<NowField widget>`) looks up that name only; any other field looks up its `format`, then its `type` (e.g. `{ rating: MyRating, boolean: MyToggle, date: MyDatePicker }`). Fields with no match use the built-in widgets. `<NowField render>` still wins. |
| `children` | `React.ReactNode` | No | - | `<NowField>` markers. The form reads direct children only, not markers inside fragments, and renders no other children. |

### `NowFormTableProps` [#nowformtableprops]

Table-mode props: the form fetches its own schema, UI, and record for `table` / `sysId` and saves via the Glide record API.

Also accepts every prop of `NowFormCommonProps`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `table` | `string` | Yes | - | Glide table name. Form fetches schema, UI, and record automatically. |
| `sysId` | `string` | No | - | Record sys_id to load. Omit (or pass `""` / `"-1"`) for a new-record form: the form loads the table's create layout with default values and inserts on save. Changing it reloads the form and drops unsaved edits. |
| `onCreated` | `(sysId: string) => void` | No | - | Called with the new sys_id after an insert. The form stays in create mode, so update `sysId` here or the next Save inserts again. |
| `view` | `string` | No | - | Form view (e.g. `"default"`, `"mobile"`, `"esc"`). Wires through to the GraphQL `view` variable on `nowUiForm`. Falls back to the platform default when omitted. |
| `hidePlatformActions` | `boolean` | No | - | Skip the record's platform UI Actions (Resolve, etc.) and show only the built-in Save/Delete/Cancel. By default they are fetched — condition/ACL-filtered server-side — and rendered alongside the built-in actions; set this to avoid the extra round-trip. |
| `defaultData` | `Record<string, unknown>` | No | - | Initial values for a new record, layered over the defaults the table's create layout loads with. Keys are field names, and values take the same shape the form holds (a reference field takes its sys_id). A field that isn't on the form view is still submitted with the insert. Create mode only: ignored when `sysId` names an existing record. Read when the form loads (and again on a reload), not on every render, so passing a new object each render doesn't reset the user's edits. The prefilled values are the form's starting point, so they don't count as unsaved changes by themselves. |

### `NowFormSchemaProps` [#nowformschemaprops]

Schema-mode props: the consumer supplies the JSON Schema and data, and owns the submit wiring.

Also accepts every prop of `NowFormCommonProps`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `schema` | `JSONSchema7` | Yes | - | JSON Schema describing the fields to render. |
| `ui` | `UISchema` | No | - | UI Schema layered on top: per-field options and an optional section layout. |
| `data` | `Record<string, unknown>` | No | - | Controlled values. Pass `onChange` too, or the form ignores edits. |
| `defaultData` | `Record<string, unknown>` | No | - | Uncontrolled initial values, read once on mount. |
| `onChange` | `(data: Record<string, unknown>, change: { field: string; value: unknown }) => void` | No | - | Fires on every field edit with the next data and the field that changed. |
| `displayValues` | `Record<string, string>` | No | - | Labels for reference fields, keyed by field name. |

Notes:

- `NowForm` picks table mode when `table` is a string. Otherwise it uses schema mode, so `table={undefined}` renders a schema-mode form.
- `className` lands on the `<form>` after the `ds-form` class. `NowForm` doesn't forward a `ref` or spread other props.
- In table mode, `mode` overrides the mode the form derives from `sysId`. Set `mode` only for `"readonly"` or `"display"`. A `mode="edit"` on a new record shows Delete and the "Save" label, but Save still inserts.

## Types [#types]

| Type | Definition | Description |
| --- | --- | --- |
| `FormOperation` | `'submit' \| 'delete'` | Which operation completed or failed — see `onSuccess`/`onError`. |

### `NowFormActionsConfig` [#nowformactionsconfig]

Everything about the form's footer actions, in one place — the three built-ins, any custom actions alongside them, and what happens after any of them completes. `submit`/`delete`/`cancel` each configure one built-in action without replacing the others — there's no separate "full override" mode. To add a custom action (e.g. "Assign to me") alongside the built-ins, use `custom`; to remove a built-in entirely, set its `hideAction: true`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `submit` | `NowFormSubmitAction` | No | - |  |
| `delete` | `NowFormDeleteAction` | No | - |  |
| `cancel` | `NowFormCancelAction` | No | - |  |
| `custom` | `FormAction[]` | No | - | Custom actions, rendered after the platform UI Actions and before Cancel and Save. `onSuccess` and `onError` don't fire for them. |
| `onSuccess` | `(event: FormResultEvent) => void` | No | - | Called after a submit or a delete succeeds, including after `onSubmit` or `onDelete` calls `preventDefault()`. `event.operation` says which. Call `event.preventDefault()` to hide the form's follow-up messages. |
| `onError` | `(event: FormErrorEvent) => void` | No | - | Called after a submit or a delete throws. `event.operation` says which. Call `event.preventDefault()` to hide the form's `negative` banner. |
| `hideActions` | `boolean` | No | `false` | Suppress the built-in footer action bar. The actions are still computed and published to the nearest `NowFormProvider`, so you can render them elsewhere (e.g. a header) with `<NowFormActions>`. |

### `NowFormSubmitAction` [#nowformsubmitaction]

Configuration for the built-in submit ("Save"/"Create") action — see `submit`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | No | `"Save" ("Create" in create mode)` |  |
| `variant` | `ButtonVariant` | No | `"primary"` |  |
| `hideAction` | `boolean` | No | - | `true` removes Save from every bar, including an external `<NowFormActions>`. A button with `form={formId}` still submits. |
| `onSubmit` | `(event: NowFormSubmitEvent) => void \| Promise<void>` | No | - | Submit intercept. Receives `{ data, preventDefault, validateField, validateForm, setFieldErrors, setFormMessages }`. The auto-wired default save (Glide, table mode) runs after this resolves UNLESS the consumer calls `preventDefault()`. Omit this to run the default with no intercept. |

### `NowFormSubmitEvent` [#nowformsubmitevent]

Argument passed to a consumer's `actions.submit.onSubmit`. The built-in validation (mandatory + JSON-Schema + data-type) has already passed by the time this runs; the form's default save runs AFTER your handler resolves, UNLESS you call `preventDefault()`. Async handlers are awaited first, so the default never races your code. For custom form-wide validation, do it here: run your checks (optionally reusing the engine via `validateField` / `validateForm`), surface messages with `setFieldErrors` / `setFormMessages`, and `preventDefault()` to stop the save. - Throwing skips the default save and fires `onError`. - `preventDefault()` still counts as success: `onSuccess` fires. - `preventDefault()` is idempotent. - In schema mode there's no default save, so `preventDefault` is a no-op.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `Record<string, unknown>` | Yes | - | Current form values at the moment the user clicked Save. |
| `preventDefault` | `() => void` | Yes | - | Skip the auto-wired default save (Glide save + reload in table mode). No-op in schema mode (BYO — no default). |
| `validateField` | `(name: string) => Promise<string[]>` | Yes | - | Run the validation engine on one field; returns its error messages. Throws `UnknownFieldError` for a name not in this form — a programmer error, not a submit failure. |
| `validateForm` | `() => Promise<ValidationResult>` | Yes | - | Run the validation engine on the whole form. |
| `setFieldErrors` | `(errors: Record<string, string[]>) => void` | Yes | - | Merge field errors into the form's inline error UI — keys not present in `errors` are left untouched, so independent checks can each report their own field without clobbering one another. |
| `setFormMessages` | `(messages: ValidationFormMessage[]) => void` | Yes | - | Append summary messages to the form's error UI (does not replace existing messages from this or an earlier `setFormMessages` call). |

### `UnknownFieldError` [#unknownfielderror]

Thrown by `validateField(name)` for a name not in this form. Distinct from `Error` so `handleSubmit` can tell a typo'd field name (programmer error) apart from a real submit failure — it fails loud in dev instead of showing a misleading `submitError` banner to the end user.

### `NowFormDeleteAction` [#nowformdeleteaction]

Configuration for the built-in Delete action — see `delete`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | No | `"Delete"` |  |
| `variant` | `ButtonVariant` | No | `"negative"` |  |
| `hideAction` | `boolean` | No | - | Explicit override for whether this action renders. - Omit (`undefined`) to keep the default: shown when a delete is wired (`onDelete` and/or the auto-wired default delete in table mode), automatically hidden in create mode (there's no record yet). - `false` forces it to show even in create mode. - `true` always suppresses it, unconditionally. |
| `onDelete` | `(event: DeleteEvent) => void \| Promise<void>` | No | - | Delete intercept. Receives `{ data, preventDefault }`. In table mode the auto-wired Glide delete runs after this resolves unless you call `preventDefault()`. Runs only after the user confirms the built-in "Delete this record" dialog, so don't open a confirmation of your own here (that would confirm twice). Use the intercept to run a soft delete or replace the default entirely. |

### `DeleteEvent` [#deleteevent]

Argument passed to a consumer's `actions.delete.onDelete`. Mirrors `NowFormSubmitEvent`: the form's default delete (Glide delete in table mode) runs AFTER your handler resolves, UNLESS you call `preventDefault()`. Your handler runs only after the user confirms the built-in "Delete this record" dialog, so don't open a confirmation of your own here (that would confirm twice). Use the intercept to run a soft delete or replace the default entirely.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `Record<string, unknown>` | Yes | - | Current form values at the moment the user clicked Delete. |
| `preventDefault` | `() => void` | Yes | - | Skip the auto-wired default delete. No-op in schema mode. |

### `NowFormCancelAction` [#nowformcancelaction]

Configuration for the built-in Cancel action — see `cancel`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | No | `"Cancel"` |  |
| `variant` | `ButtonVariant` | No | `"secondary"` |  |
| `hideAction` | `boolean` | No | - | `true` hides Cancel even when `onCancel` is set. |
| `onCancel` | `() => void` | No | - | Cancel renders only when this is set. The form doesn't reset values. |

### `FormResultEvent` [#formresultevent]

Passed to `onSuccess`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `operation` | `FormOperation` | Yes | - | `"submit"` or `"delete"`. |
| `preventDefault` | `() => void` | Yes | - | Skip the form's own default follow-up messaging for this success. |

### `FormErrorEvent` [#formerrorevent]

Passed to `onError`.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `operation` | `FormOperation` | Yes | - | `"submit"` or `"delete"`. |
| `error` | `GlideWriteError` | Yes | - | The normalized failure. |
| `preventDefault` | `() => void` | Yes | - | Skip the form's own default negative banner for this failure. |

## Anatomy [#anatomy]

<AnatomyDiagram />

```text
<NowForm>                          table, schema, mode
  <NowField />                     name, label, widget, readOnly, render · optional
  messages (rendered for you)      messageOptions
  section (rendered for you)       ui, selective, view
    row (rendered for you)
      cell (rendered for you)
        field group (rendered for you)
  action bar (rendered for you)    actions, mode
```

| Part | Renders | Class | Props | Notes |
| --- | --- | --- | --- | --- |
| `NowForm` | `<form>` | `ds-form` | `table`, `schema`, `mode` | Root. `table` loads a Glide record (table mode); `schema` renders your data (schema mode). It also portals toast messages and the confirm dialog to `<body>`. In table mode, a Loading or error notification replaces the `<form>` until the record loads. |
| `NowField` | nothing |  | `name`, `label`, `widget`, `readOnly`, `render` | Optional. From `@servicenow/ui-react/NowField`. A marker that renders nothing. The form layers its props over the schema field with the same `name`. Only direct children count, not markers inside a fragment. With `selective`, the markers are the whole field list, in markup order. `render` replaces the widget, and no `FieldWrapper` renders. |
| messages (built-in) | `<div>` | `ds-form__messages` | `messageOptions` | Form-level messages routed to `top`, as notification cards. A second region below the fields takes `bottom`. Each renders only while it has messages. `messageOptions` routes each bucket. |
| section (built-in) | `<fieldset>` | `ds-form__section` | `ui`, `selective`, `view` | One per section in `ui.layout.sections`. A captioned section gets a `<legend>`, and two or more captioned sections render as `Tabs` instead. `selective` ignores the layout. `view` picks the layout in table mode. Without a layout, or with `selective`, field groups sit directly in the `<form>`, one per line. |
| row (built-in) | `<div>` | `ds-form__row` |  | A CSS grid with one equal column per cell. |
| cell (built-in) | `<div>` | `ds-form__cell` |  | Holds the fields of one layout cell, stacked. |
| field group (built-in) | `<div>` | `ds-form__field-group` |  | See A field below. |
| action bar (built-in) | `<div>` | `ds-form__actions` | `actions`, `mode` | A `NowFormActions` bar the form renders for you, with an `actionbar` message region after the buttons. `actions.hideActions` drops it, so you can render `<NowFormActions />` elsewhere, such as a header. `display` mode shows no actions, and `readonly` mode drops Save and Delete. Renders nothing when no action is visible. |

### A field [#a-field]

Each field the form renders has this structure.

<AnatomyDiagram />

```text
field group (rendered for you)
  field (rendered for you)                  description
    label (rendered for you)                label
      required marker (rendered for you)    readOnly
    control (rendered for you)
  field errors (rendered for you)           describes control (aria-describedby)
    error (rendered for you)
```

| Part | Renders | Class | Props | Notes |
| --- | --- | --- | --- | --- |
| field group (built-in) | `<div>` | `ds-form__field-group` |  | Keeps a field and its errors together, so the gap between fields falls around the pair. |
| field (built-in) | `<div>` | `ds-form__field` | `description` | The `FieldWrapper` most widgets render: label, required marker (editable fields only), and control. Boolean and Radio render their own, Radio as a `<fieldset>`. `data-field` holds the field name. A `description`, or the schema's, shows as a tooltip over the field. `Input`, `Textarea`, `Select` and `Typeahead` controls also read it through `aria-describedby`. |
| label (built-in) | `<label>` | `ds-form__label` | `label` | Shows the field's title: `label`, else the schema `title`, else the field name. Its `for` points at the control. A widget that renders its own label, such as Boolean, skips this one, and Radio uses a `<legend>`. |
| required marker (built-in) | `<span>` | `ds-form__required-marker` | `readOnly` | A ` *` inside the label, hidden from assistive technology. It renders only for a required field that can still be edited, so a read-only, disabled or display-mode field drops it. |
| control (built-in) | `<input>` | `ds-input` |  | The widget's control. This is the `Input` the string widget renders. It takes its `id`, `aria-invalid` and `aria-describedby` from the field, so the label and the errors both find it. |
| field errors (built-in) | `<div role="alert">` | `ds-form__field-errors` |  | The field's errors. Renders only while it has some. For `Input`, `Textarea`, `Select` and `Typeahead` controls, `aria-describedby` includes its id. Describes `control` (`aria-describedby`). |
| error (built-in) | `<p>` | `ds-form__field-error` |  | One paragraph per error message, led by a warning icon. |

## Table mode and schema mode [#table-mode-and-schema-mode]

The two modes share rendering, validation and the `actions` config. They differ in where data comes from and what runs on save.

| | Table mode | Schema mode |
| --- | --- | --- |
| Selected by | `table` (a string) | `schema` with no `table` |
| Schema, layout, data | Loaded for `table` / `sysId` / `view` | `schema`, `ui`, `data` or `defaultData` |
| Save | Auto-wired Glide save. An update then reloads the record. Inserts when `sysId` is omitted, `""` or `"-1"`, without a reload. | None. Save renders only when you pass `actions.submit.onSubmit`. |
| Delete | Auto-wired Glide delete | Renders only when you pass `actions.delete.onDelete` |
| Default `mode` | `"create"` for a new record, else `"edit"` | `"edit"` |
| Platform UI Actions | Fetched and rendered unless `hidePlatformActions` is set | None |
| Dirty baseline | The record as loaded or reloaded | The data at first render, then each successful submit |
| `FormActionContext` `table` / `sysId` / `reload` | Set | `undefined` / `undefined` / no-op |

The TypeScript props reject `table` and `schema` together.

In schema mode, controlled `data` without `onChange` makes the form ignore every edit. If you pass `data`, pass `onChange` too.

## Submit flow and validation order [#submit-flow-and-validation-order]

On submit, `NowForm` runs these steps in order and stops at the first one that fails:

1. Built-in validation runs on every editable field. It skips read-only, disabled and display-mode fields. Per field, the rules run in this order: mandatory, JSON Schema constraints, data type, then any [`<NowField validate>`](/ui/pr-preview/pr-150/docs/react/components/now-form/now-field#validation). The data type comes from the field's dictionary type, which is its column type in the platform's data dictionary (for example `ph_number`). If any field fails, the form shows inline errors and a summary and stops.
2. The form awaits `actions.submit.onSubmit`.
3. In table mode, the default save runs. `event.preventDefault()` in `onSubmit` skips it.
4. The form resets dirty state, using the submitted values as the new baseline.
5. `actions.onSuccess({ operation: "submit" })` fires.
6. The form shows its follow-up messages, unless `onSuccess` called `event.preventDefault()`.

If step 2 or 3 throws, the form fires `actions.onError({ operation: "submit", error })` and shows the error's message as a `negative` banner. Dirty state stays as it was.

The validation summary reads "The following mandatory fields are not filled in: …" for empty required fields and "The following fields contain errors: …" for the rest. Each new submit replaces the previous attempt's validation and action messages.

## The `actions` config [#the-actions-config]

`actions` configures the three built-in actions (Save, Delete, Cancel), any custom actions, and the `onSuccess` / `onError` callbacks:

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

The footer renders actions in this order: Delete, platform UI Actions, custom actions, Cancel, Save. Delete sits at the start of the bar and the rest align to the end.

| Action | Renders when | `hideAction: true` | `hideAction: false` | `mode="readonly"` | `mode="display"` |
| --- | --- | --- | --- | --- | --- |
| Save | A save is wired (`onSubmit`, or table mode) | Hidden | Same as omitted | Hidden | Hidden |
| Delete | A delete is wired and `mode` isn't `"create"` | Hidden | Shown, even in `"create"` | Hidden | Hidden |
| Cancel | `onCancel` is set | Hidden | Same as omitted | Shown | Hidden |
| Custom, platform | Always, unless the action's own `hidden(ctx)` returns `true` | n/a | n/a | Shown | Hidden |

`actions.hideActions: true` removes the footer bar but keeps the actions published. A [`NowFormActions`](/ui/pr-preview/pr-150/docs/react/components/now-form/now-form-actions) under the same [`NowFormProvider`](/ui/pr-preview/pr-150/docs/react/components/now-form/now-form-actions#how-the-bar-finds-its-form) can render them elsewhere.

## Submit [#submit]

`actions.submit.onSubmit` runs after built-in validation passes and before the default save. In table mode, the default Glide save runs after `onSubmit` resolves. To skip it, call `event.preventDefault()`:

```tsx
actions={{
	submit: {
		onSubmit: async (event) => {
			const message = await checkAvailability(event.data.username);
			if (message) {
				event.setFieldErrors({ username: [message] });
				event.preventDefault();
			}
		},
	},
}}
```

`event.preventDefault()` skips the default save but doesn't mark the submit as failed. The form still resets dirty state and fires `onSuccess({ operation: "submit" })`, even after `setFieldErrors`. If your `onSuccess` navigates away, track the block yourself:

```tsx
const blocked = useRef(false);

actions={{
	submit: {
		onSubmit: async (event) => {
			blocked.current = !isValid(event.data);
			if (blocked.current) event.preventDefault();
		},
	},
	onSuccess: (event) => {
		if (event.operation === "submit" && !blocked.current) navigate("/incidents");
	},
}}
```

To block the submit as a failure instead, throw from `onSubmit`. The form then skips `onSuccess`, fires `onError`, keeps dirty state, and shows the error's message as a `negative` banner.

Other rules:

- `event.setFieldErrors` merges into the inline errors by field name. A later call for the same field replaces that field's errors. `event.setFormMessages` appends summary messages.
- `event.validateField(name)` and `event.validateForm()` rerun the built-in engine. `validateField` throws `UnknownFieldError` for a name not in the form, and the form rethrows it instead of showing a banner.
- In schema mode there's no default save, so `event.preventDefault()` changes nothing.
- `hideAction: true` removes the Save button from every bar, including an external `NowFormActions`. Your own submit button bound with `form={formId}` from `useFormActions()` still submits the form.

## Delete [#delete]

`actions.delete.onDelete` runs before the default delete, like `onSubmit`. In table mode, the default Glide delete runs after `onDelete` resolves. Call `event.preventDefault()` to skip it.

Pressing Delete always opens a confirmation dialog first. The dialog title is "Delete this record" and the body is "This permanently deletes the record. This can't be undone." The confirm button uses `delete.label`. `onDelete` runs only after the user confirms, so don't open a second confirmation from it.

After a successful delete, the form fires `onSuccess({ operation: "delete" })`. The form doesn't reload, clear or navigate, so the deleted record stays on screen. Navigate away in `onSuccess`:

```tsx
actions={{
	onSuccess: (event) => {
		if (event.operation === "delete") navigate("/incidents");
	},
}}
```

If `onDelete` or the default delete throws, the form fires `onError({ operation: "delete", error })` and shows a `negative` banner. The record stays on screen.

## Cancel [#cancel]

`actions.cancel.onCancel` adds a Cancel button. There's no default behind it: Cancel renders only when `onCancel` is set, and pressing it calls `onCancel()` with no arguments.

```tsx
actions={{
	cancel: { onCancel: () => navigate("/incidents") },
}}
```

The form doesn't reset values or check dirty state before calling `onCancel`. To confirm before discarding edits, read `isDirty` from [`useFormDirty()`](#dirty-tracking).

## Custom actions [#custom-actions]

`actions.custom` adds buttons next to the built-ins, for example a platform-style "Assign to me":

```tsx
actions={{
	custom: [
		{ name: "assign", label: "Assign to me", onClick: (ctx) => assignToMe(ctx.sysId) },
	],
}}
```

Each entry is a [`FormAction`](/ui/pr-preview/pr-150/docs/react/components/now-form/now-form-actions#formaction). Its `onClick` receives a [`FormActionContext`](/ui/pr-preview/pr-150/docs/react/components/now-form/now-form-actions#formactioncontext) with `data`, `mode`, `table`, `sysId`, `reload` and `addMessages`.

A custom action's `onClick` is the whole operation, with no default after it. `onSuccess` and `onError` don't fire for custom actions. If `onClick` throws, the form shows a `negative` banner. To report a result yourself, call `ctx.addMessages`; see [Reporting a custom action's own outcome](/ui/pr-preview/pr-150/docs/react/components/now-form/now-form-actions#reporting-a-custom-actions-own-outcome).

## Platform UI Actions (table mode) [#platform-ui-actions-table-mode]

In table mode, the form renders the record's UI Actions (the platform's form buttons, such as Resolve). The instance returns the actions for this record, and the form shows what comes back. Set `hidePlatformActions` to skip them.

- The form drops the save, insert, update and delete verbs (`sysverb_save`, `sysverb_ws_delete`, and so on), because the built-in Save and Delete cover them.
- The rest render in their platform `order`, before your `custom` actions. Each one's `name` is `platform:<id>`.
- Clicking one sends the current values to the instance's UI Action endpoint, then reloads the record and the action list.
- A failure shows a `negative` banner. `onSuccess` and `onError` don't fire.

The actions come back with the form load. On an older instance without that support, the form fetches them separately through [`useGlideActions`](/ui/pr-preview/pr-150/docs/react/components/now-form/hooks/use-glide-actions).

## onSuccess and onError [#onsuccess-and-onerror]

`actions.onSuccess` and `actions.onError` fire after a submit or a delete finishes, with or without an intercept. `event.operation` is `"submit"` or `"delete"`.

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

| Outcome | Fires | Form's own messages |
| --- | --- | --- |
| Built-in validation fails | Neither | Inline errors and the validation summary |
| `onSubmit` calls `preventDefault()` | `onSuccess` (`"submit"`) | Only what `onSubmit` set |
| Default save succeeds | `onSuccess` (`"submit"`) | A `caution` "Saved, but the server replaced what you entered for: …" banner if a business rule changed submitted values, plus any rule messages |
| `onSubmit` or the default save throws | `onError` (`"submit"`) | A `negative` banner with `error.message`, plus any rule messages |
| Delete succeeds (default or prevented) | `onSuccess` (`"delete"`) | Any rule messages |
| `onDelete` or the default delete throws | `onError` (`"delete"`) | A `negative` banner, plus any rule messages |
| Custom or platform action | Neither | A `negative` banner if it throws |

Other rules:

- `event.preventDefault()` in either callback suppresses the form's own messages for that outcome. Field errors from a partly rewritten save still merge into the inline errors.
- `event.error` is a `GlideWriteError`. For a submit, it's the same value as `submitError` on [`useFormActions()`](/ui/pr-preview/pr-150/docs/react/components/now-form/now-form-actions#building-your-own-bar). Branch on `error.kind`, for example `"business-rule-abort"`.
- The form logs a throw from `onSuccess` or `onError` with `console.error`. It doesn't turn a success into a failure, and the form still shows its default messages.

## Fields and overrides [#fields-and-overrides]

`children` are [`NowField`](/ui/pr-preview/pr-150/docs/react/components/now-form/now-field) markers. A marker renders nothing itself: the form reads its props and layers them over the schema.

```tsx
<NowForm table="incident" sysId={sysId}>
	<NowField name="short_description" label="Summary" />
	<NowField name="description" widget="textarea" rows={6} />
</NowForm>
```

- Without `selective`, markers override fields the schema or layout already renders.
- With `selective`, the markers are the whole field list, in markup order, and the form ignores the section layout. A selective form with no markers renders no fields and logs a warning.
- The form reads only direct-child markers. It flattens arrays (`items.map(…)`) but not fragments, so it ignores markers inside `<>…</>`.
- `widgetMap` replaces widgets for this form only; see [How a field picks its widget](/ui/pr-preview/pr-150/docs/react/components/now-form/widgets#how-a-field-picks-its-widget).

[NowField](/ui/pr-preview/pr-150/docs/react/components/now-form/now-field#precedence) lists which wins when the UI Schema and marker props disagree.

## Layout and sections [#layout-and-sections]

The form uses `ui.layout.sections` when it's present and `selective` is off. Table mode fills it from the platform form layout.

| Section | Renders as |
| --- | --- |
| Empty caption (the primary section) | A `<fieldset class="ds-form__section">` at the top |
| Exactly one captioned section | A `<fieldset>` with a `<legend>` |
| Two or more captioned sections | A [`Tabs`](/ui/pr-preview/pr-150/docs/react/components/tabs) group, one tab per section |

Each row is a CSS grid with one equal column per cell. The form skips a layout field that's missing from the schema and logs a warning. Without a layout, fields render one per row in schema property order.

## Loading and errors (table mode) [#loading-and-errors-table-mode]

Until the schema and record arrive, a table-mode form renders a `NotificationMessage` reading "Loading…" and no `<form>`. If the load fails, it renders a `negative` notification reading "Error loading \{table\}: \{error\}" instead. With no form mounted, `useFormActions()` and `useFormDirty()` return `null`.

- Changing `table`, `sysId` or `view` reloads the form. The form shows "Loading…" again and drops unsaved edits without a prompt.
- The form reloads the record after each successful update and each platform UI Action. If that reload fails, the error notification replaces the whole form, even though the write succeeded.
- After an insert, the form calls `onCreated(sysId)` and doesn't reload. It stays in create mode until you change `sysId`.

Messages the instance sends with the record (for example, the record's last error) render at the top of the form. A field edit doesn't clear them; only a reload replaces them.

## Busy state [#busy-state]

While a submit is in flight, Save reads "Saving…", every action button is disabled, and every field renders read-only except a marker with `readOnly={false}`. While a non-submit action runs, its button reads "Working…". The other buttons and fields behave the same way. An external [`NowFormActions`](/ui/pr-preview/pr-150/docs/react/components/now-form/now-form-actions#two-bars-one-run-state) bound to the same form shares this state.

## Messages [#messages]

Form-level messages go through one message service per form. They include the validation summary, save and delete outcomes, messages from business rules (server-side scripts that run on save) and record messages. `messageOptions` sets where each kind renders (`"top"`, `"bottom"`, `"actionbar"`, `"toast"` or `"hidden"`) and whether the form strips markup. See [FormMessages](/ui/pr-preview/pr-150/docs/react/components/now-form/form-messages) for buckets, placements and `onMessage`.

Editing a field clears that field's error. Once no field errors remain, the form also clears the validation summary and messages set with `setFormMessages`. Save, delete and UI Action outcomes stay until the next attempt.

## Dirty tracking [#dirty-tracking]

`NowForm` tracks which fields differ from a baseline and adds a `beforeunload` prompt while any field is dirty. The browser then asks before the tab closes or reloads. The form does not guard in-app router navigation.

| Mode | Baseline | Rebased |
| --- | --- | --- |
| Table mode | The record as loaded | After each load and reload, and after each successful submit |
| Schema mode | `data` or `defaultData` at first render | After each successful submit |

Values that a table's data lookups recompute (for example, incident priority from impact and urgency) count as dirty too. Date/time strings compare by value, so `2026-08-18 11:00:00` equals `2026-08-18T11:00`.

To guard router navigation, read `useFormDirty()` under a `NowFormProvider`. It returns `{ isDirty, dirtyFields }` for the nearest form, or `null` when none is mounted:

```tsx
import { NowForm, NowFormProvider, useFormDirty } from "@servicenow/ui-react/NowForm";

function BackButton() {
	const dirty = useFormDirty();
	return (
		<button
			type="button"
			onClick={() => {
				if (!dirty?.isDirty || confirm("Discard changes?")) navigate(-1);
			}}
		>
			Back
		</button>
	);
}

<NowFormProvider>
	<BackButton />
	<NowForm table="incident" sysId={sysId} />
</NowFormProvider>;
```

Import `useFormDirty` and `NowFormProvider` from `@servicenow/ui-react/NowForm`, the same entry as `NowForm`. The form and its readers share a React context only within one entry.

For forms built without `NowForm`, `@servicenow/ui-react` also exports the underlying hooks:

- `useDirtyCheck(baseline, current)` returns `{ isDirty, dirtyFields }` by comparing two value objects key by key.
- `useBeforeUnload(active)` adds the browser's unload prompt while `active` is `true`.

## Mode [#mode]

`mode` sets how every field renders and which actions exist. A per-field `ui:readonly` or `ui:displaymode` (or the matching `<NowField>` prop) overrides the form-level value.

| `mode` | Fields | Actions |
| --- | --- | --- |
| `"edit"` | Editable | All wired actions |
| `"create"` | Editable | Delete hidden (unless `delete.hideAction: false`). Save label defaults to "Create". |
| `"readonly"` | Read-only, not `disabled`. Text inputs keep their chrome (native `readOnly`), a checkbox gets `aria-readonly`, and select and radio fields show the chosen label as text. | Save and Delete always hidden. Cancel, custom and platform actions stay. |
| `"display"` | Flat label/value text, no input chrome | None, in the footer or in any external `NowFormActions` |

In table mode, omit `mode` to let the form choose `"create"` or `"edit"` from `sysId`. Built-in validation skips fields that render read-only or as display text.

## Accessibility [#accessibility]

- `NowForm` renders a real `<form>` with a generated `id` and `noValidate`. The browser's own validation bubbles stay off; built-in widgets still set the native `required` attribute.
- Each field gets a `useId()`-based id. The label points at the control. For `Input`, `Textarea`, `Select` and `Typeahead`, the control's `aria-describedby` lists the hint and error ids. `aria-invalid` is on while the field has errors.
- Field errors render in a `role="alert"` region under the field.
- Labels, required markers and hint tooltips come from [`FieldWrapper`](/ui/pr-preview/pr-150/docs/react/components/now-form/field-wrapper). The built-in Boolean and Radio widgets render their own wrapper, so they get no `aria-describedby` and no hint span. The visual required asterisk is `aria-hidden`. Read-only and display-mode fields drop it.
- Delete and any action with `confirm` open an [`AlertDialog`](/ui/pr-preview/pr-150/docs/react/components/alert-dialog), rendered in a portal.
- If you render two React roots on one page, give each its own `identifierPrefix`. Otherwise `useId()` ids can collide across roots.
- Custom widgets are yours to make accessible. Render inside `FieldWrapper` for the label wiring. A widget whose control isn't `Input`, `Textarea`, `Select` or `Typeahead` must apply [`useFieldA11y()`](/ui/pr-preview/pr-150/docs/react/components/now-form/field-wrapper#also-exported) itself.

## Caveats [#caveats]

- **`preventDefault()` counts as success.** A submit blocked with `event.preventDefault()` still resets dirty state and fires `onSuccess`. If `onSuccess` navigates, track the block in a ref, or throw from `onSubmit` instead; see [Submit](#submit).
- **A second Save after an insert inserts again.** The form stays in create mode after an insert. Set `sysId` to the new id in `onCreated`, or navigate away.
- **A delete leaves the record on screen.** The form doesn't reload or navigate after a delete. Handle `onSuccess({ operation: "delete" })`.
- **A failed post-save reload hides the form.** The write succeeded and `onSuccess` fires, but the "Error loading …" notification replaces the form. Remount the form (for example with a new `key`) to recover.
- **The schema-mode baseline stays at its mount value.** If `data` arrives asynchronously after mount, edits compare against the empty initial data. Mount `NowForm` once the data is ready, or give it a `key` that changes when the data loads.
- **Changing `sysId` drops edits.** The form reloads without a dirty prompt. Check `useFormDirty()` before changing it.