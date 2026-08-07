# NowSchemaField

A marker inside [NowSchemaForm](./NowSchemaForm.md) that overrides one field.

```ts
import { NowSchemaField } from "@servicenow/react-components/NowSchemaField";
```

## When to use

- To override a single field's label, widget, placeholder, or read-only state.
- To choose which fields render, and in what order (with the form's `selective`).
- To take over a field's rendering completely, via `render`.
- To add field-level validation, via `validate`.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/NowSchemaField.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/NowSchemaField.example.tsx -->
```tsx
import { Badge } from "@servicenow/react-components/Badge";
import { NowSchemaField } from "@servicenow/react-components/NowSchemaField";
import { NowSchemaForm } from "@servicenow/react-components/NowSchemaForm";

export default function Example() {
	return (
		// `selective` — render exactly these fields, in this order, and nothing
		// else from the schema.
		<NowSchemaForm table="incident" sysId="a9e9c33d" selective>
			<NowSchemaField name="number" readOnly />

			<NowSchemaField
				name="short_description"
				label="Summary"
				placeholder="One line, no punctuation"
			/>

			{/* Force a widget the schema wouldn't have picked. */}
			<NowSchemaField name="description" widget="textarea" rows={6} />

			{/* Field-level validation, run at submit alongside the built-in rules. */}
			<NowSchemaField
				name="assigned_to"
				validate={({ value, data }) =>
					data.state === "2" && !value
						? "In-progress incidents need an assignee."
						: null
				}
			/>

			{/* `render` takes over the field completely — everything but `name`
			    is ignored. */}
			<NowSchemaField
				name="priority"
				render={(ctx) => (
					<Badge tone={ctx.value === "1" ? "negative" : "neutral"}>
						P{String(ctx.value)}
					</Badge>
				)}
			/>
		</NowSchemaForm>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowSchemaField.props.generated.md) -->
<!-- The below content is automatically added from ./generated/NowSchemaField.props.generated.md -->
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
| `render` | `(ctx: NowSchemaFieldRenderContext) => React.ReactNode` | No | - | Custom render. When provided, everything except `name` is ignored and the function fully owns the field's UI. |
| `validate` | `FieldValidateHandler` | No | - | Custom validation for this field, run on submit. See `FieldValidateHandler`. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowSchemaField.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NowSchemaField.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `NowSchemaFieldRenderContext` | `WidgetContext` |  |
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

## Precedence

For one field, highest wins:

1. `render` — if set, everything except `name` is ignored.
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
<NowSchemaForm table="incident" sysId={sysId}>
	<NowSchemaField name="description" widget="textarea" rows={6} />
</NowSchemaForm>

{/* Selective mode: exactly these fields, in this order, and nothing else. */}
<NowSchemaForm table="incident" sysId={sysId} selective>
	<NowSchemaField name="number" readOnly />
	<NowSchemaField name="short_description" />
</NowSchemaForm>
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
<NowSchemaField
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

## Custom rendering

`render` receives the field's `WidgetContext` — value, schema, UI options,
`setValue`, `errors` — and fully owns the field's UI. Wrap the result in
[`FieldWrapper`](./FieldWrapper.md) to keep the form's label, required marker, and
hint tooltip:

```tsx
<NowSchemaField
	name="priority"
	render={(ctx) => (
		<FieldWrapper ctx={ctx}>
			<PriorityPicker value={ctx.value} onChange={ctx.setValue} />
		</FieldWrapper>
	)}
/>
```

For a widget you want on *every* form rather than one field, register it in the
[widget registry](./registry.md) instead.
