# NowForm

A form built from a JSON Schema — or, in table mode, from a ServiceNow table.

```ts
import { NowForm } from "@servicenow/react-components/NowForm";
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
<!-- MARKDOWN-AUTO-DOCS:END -->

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

### `NowFormTableProps`

Table-mode props: the form fetches its own schema, UI, and record for `table` / `sysId` and saves via the Glide record API.

Accepts every prop of `NowFormCommonProps`.

### `NowFormSchemaProps`

Schema-mode props: the consumer supplies the JSON Schema and data, and owns the submit wiring.

Accepts every prop of `NowFormCommonProps`.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowForm.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NowForm.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `FormMessage` | `ValidationFormMessage` | A form-level message (mandatory/error summary, or consumer-supplied). |

### `FormMessageOptions`

How the form renders server-authored messages.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `showServerDetail` | `boolean` | No | - | Also render the server's raw failure detail alongside the friendly message. The platform's abort text names the business rule and its sys_id — exactly what a developer or admin wants and what an end user should not be shown, so it's off by default. Turn it on for admin consoles and dev surfaces. |
| `stripMarkup` | `boolean` | No | `true` | Reduce business-rule messages to their text content before rendering. On by default: a rule may pass markup to `gs.addInfoMessage`, and a surface rendering text would show it verbatim. Pass `false` to keep the text exactly as sent — worth it if your rules write literal markup they expect to survive, since stripping costs an encoded `&lt;tag&gt;`. |

### `UnknownFieldError`

Thrown by `validateField(name)` for a name not in this form. Distinct from `Error` so `handleSubmit` can tell a typo'd field name (programmer error) apart from a real submit failure — it fails loud in dev instead of showing a misleading `submitError` banner to the end user.

### `SubmitEvent`

Argument passed to a consumer's `onSubmit`. The built-in validation (mandatory + JSON-Schema + data-type) has already passed by the time this runs; the form's default save runs AFTER your handler resolves, UNLESS you call `preventDefault()`. Async handlers are awaited first, so the default never races your code. For custom form-wide validation, do it here: run your checks (optionally reusing the engine via `validateField` / `validateForm`), surface messages with `setFieldErrors` / `setFormMessages`, and `preventDefault()` to stop the save. - Throwing from the handler counts as preventing the default; the thrown error is surfaced as `submitError` on the form. - `preventDefault()` is idempotent. - In schema mode (BYO) there's no default save, so `preventDefault` is a no-op.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `Record<string, unknown>` | Yes | - | Current form values at the moment the user clicked Save. |
| `preventDefault` | `() => void` | Yes | - | Skip the auto-wired default save (Glide save + reload in table mode). No-op in schema mode (BYO — no default). |
| `validateField` | `(name: string) => Promise<string[]>` | Yes | - | Run the validation engine on one field; returns its error messages. Throws `UnknownFieldError` for a name not in this form — a programmer error, not a submit failure. |
| `validateForm` | `() => Promise<ValidationResult>` | Yes | - | Run the validation engine on the whole form. |
| `setFieldErrors` | `(errors: Record<string, string[]>) => void` | Yes | - | Merge field errors into the form's inline error UI — keys not present in `errors` are left untouched, so independent checks can each report their own field without clobbering one another. |
| `setFormMessages` | `(messages: FormMessage[]) => void` | Yes | - | Append summary messages to the form's error UI (does not replace existing messages from this or an earlier `setFormMessages` call). |

### `DeleteEvent`

Argument passed to a consumer's `onDelete`. Mirrors `SubmitEvent`: the form's default delete (Glide delete in table mode) runs AFTER your handler resolves, UNLESS you call `preventDefault()`. Use the intercept to confirm-with-your-own-modal, run a soft delete, or replace the default entirely.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `data` | `Record<string, unknown>` | Yes | - | Current form values at the moment the user clicked Delete. |
| `preventDefault` | `() => void` | Yes | - | Skip the auto-wired default delete. No-op in schema mode. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Submit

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

## Delete

`onDelete` mirrors `onSubmit`: the default Glide delete runs after your handler
unless you prevent it. The Delete action appears when a delete is wired *and* the
record exists — it's hidden in create mode, since there's nothing to delete yet.

`deletable={false}` suppresses it in table mode. In schema mode Delete only appears
if you pass `onDelete`.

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

## Actions

The footer is built from the form's state: Save when a submit is wired, the
record's platform UI Actions in table mode, Delete when applicable, Cancel when
`onCancel` is given. Replace the set entirely with `actions`, or move the bar
elsewhere with `hideActions` plus
[`NowFormActions`](./NowFormActions.md).

## Read-only and display mode

Two different things:

- `readOnly` keeps the input chrome but blocks editing. A per-field
  `ui:readonly` still wins, so individual fields can opt back in.
- `displayMode="display"` drops the chrome and renders flat label/value text — the
  better choice for a record-view screen.

## Accessibility

- The form renders a real `<form>` with an `id`, which is what lets a Save button
  outside it (`form={formId}`) still submit.
- Field labels, required markers, and hint tooltips come from
  [`FieldWrapper`](./FieldWrapper.md). A read-only or display-mode field drops the
  required marker, since it can't be filled in.
- Validation messages render inline per field and as a form-level summary; the
  widgets set `aria-invalid` from the same state.
- Custom widgets are yours to make accessible. Render inside `FieldWrapper` and it
  handles the label wiring for you.
