# NowField

A marker that configures one field of its parent [NowForm](./NowForm.md). It renders nothing; the form reads its props.

`NowField` returns `null`.

```ts
import { NowField } from "@servicenow/ui-react/NowField";
```

## When to use

- To override one field's label, widget, description, placeholder, or read-only or disabled state.
- To choose which fields render, and in what order, with the form's `selective` prop.
- To replace a field's widget with your own output, via `render`.
- To add a field-level rule that runs at submit, via `validate`.

For a widget that applies to every field of a type or format, use `<NowForm widgetMap>` instead. See [Widgets](./widgets.md).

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

			{/* `render` replaces the widget. The marker's other props still feed
			    `ctx.ui`, and the form still renders the field's errors below. */}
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
| `render` | `(ctx: WidgetContext) => React.ReactNode` | No | - | Custom render. When provided, the function replaces the field's widget, also in display mode. The other props still apply: they're merged into the `ctx.ui` it receives (and `readOnly`/`disabled` skip validation), `validate` still runs, and the form still renders the field's error list below the returned output. The output gets no label unless you wrap it in `FieldWrapper`. |
| `validate` | `FieldValidateHandler` | No | - | Custom validation for this field, run on submit only, after the built-in rules. Never runs for a read-only, disabled, or display-mode field (including a form-level `mode="readonly"`/`"display"`). See `FieldValidateHandler`. |
<!-- MARKDOWN-AUTO-DOCS:END -->

`readOnly={false}` and `disabled={false}` are explicit values, not "unset". A form-level `mode="readonly"` only fills `ui:readonly` when the field leaves it undefined, so `<NowField readOnly={false}>` keeps that one field editable. This does not unlock a platform read-only field; see [Caveats](#caveats).

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowField.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NowField.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `FieldValidateHandler` | `(event: FieldValidateEvent) => string \| string[] \| null \| void \| Promise<string \| string[] \| null \| void>` | Per-field validator. Return one or more error messages to mark the field invalid, or `null`/`undefined`/`void` when it's valid. Runs at submit, alongside (or, via `preventDefault`, instead of) the built-in rules. |

### `FieldValidateEvent`

Argument passed to a field-level `validate`. Calling `preventDefault()` makes this validator's result authoritative for THIS field: it discards every built-in error (mandatory, JSON-Schema, data-type). With `preventDefault()` and no returned message, the field is valid.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `unknown` | Yes | - | Current value of this field. |
| `data` | `Record<string, unknown>` | Yes | - | All current form values (for cross-field checks). |
| `preventDefault` | `() => void` | Yes | - | Discard the built-in rules' errors for this field, keeping only this validator's (none, if it returns nothing). |
<!-- MARKDOWN-AUTO-DOCS:END -->

## How the form reads markers

`<NowForm>` walks its `children` with `React.Children.forEach` whenever they change, and keeps only elements whose type is `NowField`. The form never renders its `children`.

| Marker shape | Result |
| --- | --- |
| Direct child of `<NowForm>` | Read. |
| Inside an array (for example `fields.map(...)`) | Read. Arrays are flattened. |
| Inside a fragment, a `<div>`, or your own component | Ignored. The form does not look inside other elements. |
| No `name` | Ignored, with a `console.warn`. |
| Same `name` as an earlier marker | Ignored. The first marker wins, with a `console.warn`. |
| `name` not in the JSON Schema, `selective` form | Skipped, with a `console.warn`. |
| `name` not in the JSON Schema, default form | Ignored silently. |

Markup order matters only in selective mode. The form recognizes a marker by a registered symbol, not by function identity, so a `NowField` imported from a different entry still counts.

## Selective and override mode

The form's `selective` prop decides what the markers mean:

| `selective` | Fields rendered | Order | `ui.layout` sections |
| --- | --- | --- | --- |
| `false` (default) | Every field from the schema or platform layout. Markers only override. | Schema or layout order | Used |
| `true` | Only fields that have a marker. | Marker order | Ignored |

```tsx
{/* Override mode: the platform layout renders, with one field changed. */}
<NowForm table="incident" sysId={sysId}>
	<NowField name="description" widget="textarea" rows={6} />
</NowForm>

{/* Selective mode: exactly these fields, in this order. */}
<NowForm table="incident" sysId={sysId} selective>
	<NowField name="number" readOnly />
	<NowField name="short_description" />
</NowForm>
```

A `selective` form with no markers renders no fields and logs a `console.warn`.

## Precedence

For one field, highest wins:

1. `render`: replaces the widget. See [Custom rendering](#custom-rendering) for what still applies.
2. Typed props on the marker (`widget`, `label`, `description`, `placeholder`, `readOnly`, `disabled`, `rows`).
3. `uiOptions` on the marker.
4. The UI Schema's `ui.fields[name]`.
5. The form's `mode` (`"readonly"` sets `ui:readonly`, `"display"` sets `ui:displaymode`), applied only where 2–4 left the key undefined.
6. JSON Schema defaults.

Each typed prop writes one UI Schema key:

| Prop | UI Schema key |
| --- | --- |
| `widget` | `ui:widget` |
| `label` | `ui:title` |
| `description` | `ui:description` |
| `placeholder` | `ui:placeholder` |
| `readOnly` | `ui:readonly` |
| `disabled` | `ui:disabled` |
| `rows` | `ui:options.rows` |

A `label` prop therefore beats a `ui:title` inside `uiOptions`. A nested `ui:options` object in `uiOptions` merges key by key with the UI Schema's, instead of replacing it.

## Validation

`validate` runs only at submit. The form calls it after the built-in rules (mandatory, JSON Schema constraints, data type) for the same field. It receives `{ value, data, preventDefault }`, so cross-field checks can read `data`.

| Validator result | Field outcome |
| --- | --- |
| `null`, `undefined`, `""`, or `[]` | No extra errors. Built-in errors stay. |
| A string, or an array of strings | Those messages are added after the built-in errors. Empty strings in an array are dropped. |
| `preventDefault()` called, plus messages | Only this validator's messages remain. Built-in errors are discarded. |
| `preventDefault()` called, no messages | The field is valid, even if a built-in rule failed. |
| Returned promise rejects | The submit stops. The form shows its save-failure banner and calls `actions.onError`. |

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

The form awaits async validators. It validates all fields concurrently, so the slowest validator sets the submit delay. If any field has errors, `onSubmit` and the default save don't run.

`validate` never runs for a field that is read-only, disabled, or in display mode. That includes every field of a form with `mode="readonly"` or `mode="display"`, unless the marker sets `readOnly={false}`. That override works only against the form-level `mode`; see [Caveats](#caveats). A marker whose `name` isn't in the schema never validates.

Editing a field clears that field's errors. Nothing re-runs `validate` until the next submit.

## Custom rendering

`render` receives the field's `WidgetContext` and its return value replaces the widget:

| `ctx` field | Contents |
| --- | --- |
| `name`, `schema`, `required` | The field's JSON Schema property and whether it is required. |
| `ui` | The merged UI options from [Precedence](#precedence), including `ui:readonly` and `ui:displaymode` from the form's `mode`. |
| `value`, `displayValue` | The current value. `displayValue` is the server's display string, for example a reference field's record name. |
| `setValue(next)` | Updates the form value and clears this field's errors. |
| `errors` | Messages from the last submit, or `undefined`. |
| `setOptions` | Reports a choice field's live option list to validation. |

`render` wins over display mode, so `mode="display"` still calls it. Check `ctx.ui?.["ui:displaymode"] === "display"` to render a read-only view yourself. While any action is running, `ctx.ui["ui:readonly"]` is `true` unless the marker or UI Schema already set it.

`render` output does not include a label. Wrap it in [`FieldWrapper`](./FieldWrapper.md) to keep the form's label, required marker, and hint tooltip:

```tsx
import { FieldWrapper } from "@servicenow/nui-react/FieldWrapper";

<NowField
	name="priority"
	render={(ctx) => (
		<FieldWrapper ctx={ctx}>
			<PriorityPicker value={ctx.value} onChange={ctx.setValue} />
		</FieldWrapper>
	)}
/>
```

The marker's other props still apply with `render`. `label`, `readOnly`, `uiOptions` and the rest merge into `ctx.ui`. `readOnly` and `disabled` also skip `validate`. The form still renders the field's error list (`role="alert"`) below the `render` output.

## Accessibility

- The form wraps `render` output in the same field context as the built-in widgets. A custom control can call `useFieldA11y()` to read this field's `id`, `describedBy` and `invalid`, and set `id`, `aria-describedby` and `aria-invalid` on itself. See [`FieldWrapper`](./FieldWrapper.md#also-exported).
- `Input`, `Textarea`, `Select` and `Typeahead` read that context on their own. Any other control rendered by `render` needs the attributes set by hand, or it has no label association.
- A `render` function that skips `FieldWrapper` must supply its own visible label or `aria-label`.

## Caveats

- **`readOnly={false}` overrides only the form-level `ui:readonly`.** It beats `mode="readonly"`. It does not beat a field's `schema.readOnly`. The field is read-only when `ui:readonly` or `schema.readOnly` is true, and table mode sets `schema.readOnly` for platform read-only fields. Those fields stay read-only.
- **Markers inside fragments are ignored.** The form reads only direct-child markers and flattens arrays. A `<NowField>` inside `<>...</>` has no effect. This is a known bug.
