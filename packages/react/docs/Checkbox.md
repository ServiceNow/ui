# Checkbox

A box the user checks to turn one option on or off, with an optional built-in label.

Wraps Radix `Checkbox.Root` and renders `<button role="checkbox">`, with an optional `<label>`.

```ts
import { Checkbox } from "@servicenow/ui-react/Checkbox";
```

## When to use

- For an independent on/off choice that takes effect on save.
- For a set of non-exclusive options.
- For the "select all" control above a list, using the indeterminate state.

Use a [Switch](./Switch.md) when the change takes effect immediately, and a
[RadioGroup](./RadioGroup.md) when the options are mutually exclusive.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Checkbox.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Checkbox.example.tsx -->
```tsx
import { Checkbox } from "@servicenow/ui-react/Checkbox";
import { useState } from "react";

export default function Example() {
	const [notify, setNotify] = useState(true);

	return (
		<div style={{ display: "grid", gap: 8 }}>
			{/* `label` renders the <label> and wires it to the box for you. */}
			<Checkbox
				label="Notify the caller on update"
				checked={notify}
				onCheckedChange={(next) => setNotify(next === true)}
			/>

			<Checkbox label="Include closed records" defaultChecked />

			{/* A parent of a partially-selected set. */}
			<Checkbox label="All assignment groups" checked="indeterminate" />

			<Checkbox label="Locked by policy" disabled />
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- PROPS-EXPLORER attrs="label:text='Accept the terms' disabled:boolean defaultChecked:boolean" -->

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Checkbox.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Checkbox.props.generated.md -->
Also accepts every prop of the Radix `Checkbox.Root` primitive (from `@radix-ui/react-checkbox`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `React.ReactNode` | No | - | Text rendered in a `<label>` wired to the box, so clicking it toggles. Omit to render the bare box and supply your own label. |
| `defaultChecked` | `boolean \| "indeterminate"` | No | - |  |
| `asChild` | `boolean` | No | - |  |
| `checked` | `boolean \| "indeterminate"` | No | - |  |
| `required` | `boolean` | No | - |  |
| `onCheckedChange` | `(checked: boolean \| "indeterminate") => void` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Checkbox.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Checkbox.types.generated.md -->
_`Checkbox` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props notes

- `className` and `ref` land on the `<button>` (`ds-checkbox`), not on the label row. `ref` is an `HTMLButtonElement`.
- Every other prop (`checked`, `defaultChecked`, `disabled`, `required`, `name`, `value`, `form`, `aria-*`) goes to the Radix root.
- If `label` is `undefined`, the component renders the bare button. Any other value, including `""` or `0`, renders the `<label class="ds-checkbox-row">`.

## Controlled and uncontrolled

Pass `checked` plus `onCheckedChange` to control the box. Pass `defaultChecked` to let it manage its own state.

`checked` accepts `true`, `false`, or `"indeterminate"`. `onCheckedChange` receives `boolean | "indeterminate"`. Narrow it before storing a boolean:

```tsx
<Checkbox
	checked={value}
	onCheckedChange={(next) => setValue(next === true)}
/>
```

## Indeterminate state

`"indeterminate"` is a display state. The button sets `aria-checked="mixed"` and the indicator shows a dash. A click on an indeterminate box moves it to checked. `onCheckedChange` receives `true`. You own the tri-state logic:

```tsx
const all = rows.every((r) => r.selected);
const some = rows.some((r) => r.selected);

<Checkbox
	label="Select all"
	checked={all ? true : some ? "indeterminate" : false}
	onCheckedChange={(next) => selectAll(next === true)}
/>;
```

The dash icon follows the `checked` prop only. With `defaultChecked="indeterminate"` the button reports `mixed`. The indicator shows a check icon. Control `checked` if you need the dash.

## Labels

If you pass `label`, the component renders `<label htmlFor={id}>` around the button and the text. It uses your `id`, or a `useId()` value if you give none. Clicking the text toggles the box.

If the text lives elsewhere, omit `label` and name the control yourself:

```tsx
<Checkbox id="notify" aria-labelledby="notify-label" />
<span id="notify-label">Notify the caller</span>
```

## Native forms

The control is a `<button type="button">`. If it sits inside a `<form>`, or you pass `form`, Radix also renders a hidden `<input type="checkbox">` that carries `name`, `value`, `required`, and `disabled`.

- A checked box submits `name=value`. `value` defaults to `"on"`. An unchecked or indeterminate box submits nothing.
- Without `name`, the form submits nothing.
- A form `reset` sets the box back to its first-render state. A controlled box calls `onCheckedChange` with that value.
- `required` sets `aria-required` on the button and goes to the hidden input.

## Accessibility

- Every checkbox needs a name: `label`, or `aria-label` / `aria-labelledby` on the bare control. A bare control with no name has no accessible label.
- Keyboard: `Space` toggles the box. `Enter` does nothing and never submits the surrounding form.
- Group related checkboxes in a `<fieldset>` with a `<legend>`, which names the group once.
- With `disabled`, the button gets the native `disabled` attribute, and the label row gets `data-disabled`.
