# Checkbox

A box the user ticks, with an optional built-in label.

```ts
import { Checkbox } from "@servicenow/react-components/Checkbox";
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
import { Checkbox } from "@servicenow/react-components/Checkbox";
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

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Checkbox.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Checkbox.props.generated.md -->
Also accepts every prop of the Radix `Checkbox.Root` primitive (from `@radix-ui/react-checkbox`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `React.ReactNode` | No | - | Text rendered in a `<label>` wired to the box, so clicking it toggles. Omit to render the bare box and supply your own label. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Checkbox.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Checkbox.types.generated.md -->
_`Checkbox` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Three states

`checked` accepts `true`, `false`, or `"indeterminate"`, and the indicator
switches from a check to a dash. `onCheckedChange` therefore hands you
`boolean | "indeterminate"`, which is why the examples narrow it:

```tsx
<Checkbox
	checked={value}
	onCheckedChange={(next) => setValue(next === true)}
/>
```

Indeterminate is a display state only — clicking always goes to checked. Own the
tri-state logic yourself:

```tsx
const all = rows.every((r) => r.selected);
const some = rows.some((r) => r.selected);

<Checkbox
	label="Select all"
	checked={all ? true : some ? "indeterminate" : false}
	onCheckedChange={(next) => selectAll(next === true)}
/>;
```

## Labels

Passing `label` wraps the box and the text in a `<label>` and generates a
matching `id`, so clicking the text toggles the box. Omit `label` when the text
lives elsewhere — then wire it up yourself:

```tsx
<Checkbox id="notify" aria-labelledby="notify-label" />
<span id="notify-label">Notify the caller</span>
```

## Accessibility

- Every checkbox needs a name: `label`, or `aria-label` / `aria-labelledby` on the
  bare control. A styled box with no label announces as "checkbox" alone.
- The control renders as a `<button role="checkbox">`, not an `<input>`. It
  submits nothing with a native form post — read the value from state, which is
  what [NowSchemaForm](./NowSchemaForm.md) does.
- A group of related checkboxes belongs in a `<fieldset>` with a `<legend>` so the
  group's purpose is announced once instead of implied per box.
