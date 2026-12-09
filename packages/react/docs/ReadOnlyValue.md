# ReadOnlyValue

Renders an [Input](./Input.md) with `readOnly`, so a resolved field value keeps the shape of an editable field.

```ts
import { ReadOnlyValue } from "@servicenow/ui-react/ReadOnlyValue";
```

## When to use

- To show a value the user may read but not change, while keeping the alignment of the surrounding form.

[NowForm](./NowForm.md) renders this for every field in `mode="display"`, and inside the read-only Select and Radio widgets. The read-only Reference widget renders a plain Input instead. Use it directly in hand-built forms that must match a schema-driven one, and in custom widgets that render their own read-only state.

`mode="display"` on the form renders every field through `ReadOnlyValue`. The input chrome stays: each value shows in a read-only input styled by `.ds-input:read-only`, with a grey fill.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/ReadOnlyValue.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/ReadOnlyValue.example.tsx -->
```tsx
import { ReadOnlyValue } from "@servicenow/ui-react/ReadOnlyValue";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			{/* ReadOnlyValue takes no `id`, so a wrapping <label> names the input. */}
			<label style={{ display: "grid", gap: 4 }}>
				Number
				<ReadOnlyValue name="number" value="INC0010023" />
			</label>

			<label style={{ display: "grid", gap: 4 }}>
				Assigned to
				<ReadOnlyValue name="assigned_to" value="Abel Tuter" />
			</label>

			{/* A blank value renders as an em dash rather than an empty box. */}
			<label style={{ display: "grid", gap: 4 }}>
				Resolved by
				<ReadOnlyValue name="resolved_by" value="" />
			</label>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- PROPS-EXPLORER attrs="value:text=INC0010001" width="16rem" -->

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/ReadOnlyValue.props.generated.md) -->
<!-- The below content is automatically added from ./generated/ReadOnlyValue.props.generated.md -->
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | - | The resolved display string. Empty/blank renders as an em dash. |
| `name` | `string` | No | - | Field name. Set as the input's `name` and mirrored onto `data-field-value` for targeting. |
| `className` | `string` | No | - |  |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/ReadOnlyValue.types.generated.md) -->
<!-- The below content is automatically added from ./generated/ReadOnlyValue.types.generated.md -->
_`ReadOnlyValue` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## What it renders

`ReadOnlyValue` renders `<input readOnly>` through [Input](./Input.md) with these attributes:

| Attribute | Value |
| --- | --- |
| class | `ds-input ds-input--md ds-form__readonly-value`, plus `className` |
| `data-readonly` | `"true"` |
| `data-field-value` | `name` |
| `name` | `name` |
| `value` | `value`, or `—` (an em dash) if `value` is empty or whitespace-only |

The component accepts only `value`, `name`, and `className`. It forwards no `ref`, `id`, `aria-*`, or `size`. Inside a `<NowForm>` field, the inner `Input` still takes `id`, `aria-describedby`, and `aria-invalid` from the `NowForm` field context. [`FieldWrapper`](./FieldWrapper.md) renders the label and hint.

`value` is a plain string that is already resolved. Pass the display value, not a `sys_id`. For a reference field, pass `record.fields.assigned_to.displayValue`, not `.value`.

## Native forms

A `readOnly` input submits with its form, and `ReadOnlyValue` sets `name`. If you pass `name` inside a `<form>`, the control submits `name=<value>`. For a blank `value`, it submits the em dash `—`. Omit `name` if the value must not submit.

## Accessibility

- The component renders no label and accepts no `id`, so `Field`'s `htmlFor` cannot reach it outside a `<NowForm>`. Wrap it in your own `<label>`, as the example does.
- `readOnly` (not `disabled`) keeps the value focusable, selectable, and copyable.
- The em dash is plain text, not an "empty" marker. If the distinction matters, say so in the label.
