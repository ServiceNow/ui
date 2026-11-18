# NowField

A marker inside [NowForm](./NowForm.md) that overrides one field.

```ts
import { NowField } from "@servicenow/ui-react/NowField";
```

## When to use

- To override a single field's label, widget, placeholder, or read-only state.
- To choose which fields render, and in what order (with the form's `selective`).
- To take over a field's rendering completely, via `render`.
- To add field-level validation, via `validate`.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/NowField.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/NowField.example.tsx -->
```tsx
import { Badge } from "@servicenow/ui-react/Badge";
import { NowField } from "@servicenow/ui-react/NowField";
import { NowForm } from "@servicenow/ui-react/NowForm";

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
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowField.props.generated.md) -->
<!-- The below content is automatically added from ./generated/NowField.props.generated.md -->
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
| `render` | `(ctx: WidgetContext) => React.ReactNode` | No | - | Custom render. When provided, the function replaces the field's widget. The other props still apply: they're merged into the `ctx.ui` it receives (and affect validation — e.g. `readOnly` skips it), `validate` still runs, and the form still renders the field's error list below the returned output. |
| `validate` | `FieldValidateHandler` | No | - | Custom validation for this field, run on submit. Never runs for a read-only, disabled, or display-mode field (including a form-level `mode="readonly"`/`"display"`). See `FieldValidateHandler`. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowField.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NowField.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `FieldValidateHandler` | `(event: FieldValidateEvent) => string \| string[] \| null \| void \| Promise<string \| string[] \| null \| void>` | Per-field validator. Return one or more error messages to mark the field invalid, or `null`/`undefined`/`void` when it's valid. Runs at submit, alongside (or, via `preventDefault`, instead of) the built-in rules. |

### `FieldValidateEvent`

Argument passed to a field-level `validate`. Calling `preventDefault()` makes this validator's result authoritative for THIS field — it discards any errors from the built-in rules (mandatory, JSON-Schema, data-type), not just the JSON-Schema constraint check.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `unknown` | Yes | - | Current value of this field. |
| `data` | `Record<string, unknown>` | Yes | - | All current form values (for cross-field checks). |
| `preventDefault` | `() => void` | Yes | - | Discard the built-in rules' errors for this field, keeping only this validator's. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## It renders nothing

This component returns `null`. The form collects the markers from `children`,
reads their props into an override map keyed by `name`, and dispatches widgets
itself. Two consequences:

- A marker must be a direct child of the form. Wrapping one in your own component
  or a `<div>` hides it from the collection pass.
- There's no DOM to style. Layout comes from the form.

Each `name` should appear once. A duplicate marker is ignored — the first one wins
and the form logs a warning.

## Precedence

For one field, highest wins:

1. `render` — if set, it replaces the widget (see [Custom rendering](#custom-rendering)
   for what still applies).
2. Markup props on the marker (`widget`, `label`, `description`, …).
3. `uiOptions` on the marker.
4. The UI Schema's `ui.fields[name]`.
5. JSON Schema defaults.

`uiOptions` is the escape hatch for less-common UI Schema keys, and it sits *above*
the schema-derived defaults but *below* the typed props — so a `label` prop still
beats a `label` inside `uiOptions`.

## Selective vs. override mode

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

## Validation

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

`validate` never runs for a field that is read-only, disabled, or in display mode —
including every field of a form with `mode="readonly"` or `mode="display"`.

## Custom rendering

`render` receives the field's `WidgetContext` — value, schema, UI options,
`setValue`, `errors` — and replaces the field's widget. Wrap the result in
[`FieldWrapper`](./FieldWrapper.md) to keep the form's label, required marker, and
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

The marker's other props still apply alongside `render`: `label`, `readOnly`,
`uiOptions` and the rest are merged into the `ctx.ui` it receives (and affect
validation — `readOnly`, for one, skips it), `validate` still runs, and the form
still renders the field's error list below your output.

`render` runs inside the same field the built-in widgets do, so `PriorityPicker`
can call `useFieldA11y()` itself to pick up this field's `id`/`aria-describedby`/
`aria-invalid` — the same wiring `Input`/`Textarea`/`Select`/`Typeahead` already
read on their own. See [`FieldWrapper`](./FieldWrapper.md#also-exported).

For a widget you want on every field of a type or format, pass it through
`<NowForm widgetMap>` instead — see [Widgets](./widgets.md).
