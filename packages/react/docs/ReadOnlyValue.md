# ReadOnlyValue

A resolved field value shown in the shape of an input, but not editable.

```ts
import { ReadOnlyValue } from "@servicenow/react-components/ReadOnlyValue";
```

## When to use

- To show a field the user may look at but not change, while keeping the form's
  alignment and rhythm intact.

This is what [NowSchemaForm](./NowSchemaForm.md) renders for a read-only field, so
you rarely reach for it directly — the cases are hand-built forms that need to
match a schema-driven one, and custom widgets that render their own read-only
state.

For a whole form of read-only fields, `displayMode="display"` on the form drops
the input chrome entirely, which reads better than a screen full of grey boxes.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/ReadOnlyValue.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/ReadOnlyValue.example.tsx -->
```tsx
import { Field } from "@servicenow/react-components/Input";
import { ReadOnlyValue } from "@servicenow/react-components/ReadOnlyValue";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			<Field label="Number">
				<ReadOnlyValue name="number" value="INC0010023" />
			</Field>

			<Field label="Assigned to">
				<ReadOnlyValue name="assigned_to" value="Abel Tuter" />
			</Field>

			{/* A blank value renders as an em dash rather than an empty box. */}
			<Field label="Resolved by">
				<ReadOnlyValue name="resolved_by" value="" />
			</Field>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/ReadOnlyValue.props.generated.md) -->
<!-- The below content is automatically added from ./generated/ReadOnlyValue.props.generated.md -->
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | - | The resolved display string. Empty/blank renders as an em dash. |
| `name` | `string` | No | - | Field name, mirrored onto `data-field-value` for targeting. |
| `className` | `string` | No | - |  |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/ReadOnlyValue.types.generated.md) -->
<!-- The below content is automatically added from ./generated/ReadOnlyValue.types.generated.md -->
_`ReadOnlyValue` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## What it renders

An [Input](./Input.md) with `readOnly`, plus:

- `data-readonly="true"` and the `ds-form__readonly-value` class for styling.
- `data-field-value={name}`, which is the hook tests and automation target.
- An em dash (`—`) when `value` is empty or whitespace, so an empty field doesn't
  render as a blank box.

`value` is a plain string, already resolved — pass the *display* value, not a
sys_id. For a reference field that means `record.fields.assigned_to.displayValue`,
not `.value`.

## Accessibility

- It renders no label. Wrap it in a [`Field`](./Input.md) or your own `<label>`.
- `readOnly` (not `disabled`) means the value stays focusable, selectable, and
  copyable, and is announced normally — which is the point.
- The em dash announces as a dash, not as "empty". When the distinction matters,
  say so in the label or a hint rather than relying on the glyph.
