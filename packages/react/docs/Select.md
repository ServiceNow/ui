# Select

A dropdown for picking one value from a known list.

```ts
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
} from "@servicenow/nui-react/Select";
```

## When to use

- For a choice field with a fixed list — state, priority, assignment group.

Under about five options, [RadioGroup](./RadioGroup.md) shows them all without a
click. Past a few dozen, or when the list comes from a table,
[Typeahead](./Typeahead.md) is the right control — a select with 500 options is
unusable. For a menu of *actions* rather than a value, use
[DropdownMenu](./DropdownMenu.md).

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Select.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Select.example.tsx -->
```tsx
import { Field } from "@servicenow/nui-react/Input";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
} from "@servicenow/nui-react/Select";
import { useState } from "react";

export default function Example() {
	const [state, setState] = useState("2");

	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 280 }}>
			<Field label="State" htmlFor="state">
				<Select value={state} onValueChange={setState}>
					<SelectTrigger id="state">
						<SelectValue placeholder="Choose a state" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="1">New</SelectItem>
						<SelectItem value="2">In progress</SelectItem>
						<SelectItem value="3">On hold</SelectItem>
						<SelectSeparator />
						<SelectItem value="6">Resolved</SelectItem>
						<SelectItem value="7">Closed</SelectItem>
					</SelectContent>
				</Select>
			</Field>

			{/* Groups get a non-selectable heading. */}
			<Field label="Assignment group" htmlFor="assignment-group">
				<Select defaultValue="network">
					<SelectTrigger id="assignment-group">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectGroup>
							<SelectLabel>Infrastructure</SelectLabel>
							<SelectItem value="network">Network</SelectItem>
							<SelectItem value="database">Database</SelectItem>
						</SelectGroup>
						<SelectGroup>
							<SelectLabel>Support</SelectLabel>
							<SelectItem value="service-desk">Service Desk</SelectItem>
							<SelectItem value="field" disabled>
								Field Services (full)
							</SelectItem>
						</SelectGroup>
					</SelectContent>
				</Select>
			</Field>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Select.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Select.props.generated.md -->
### `Select`

Accepts every prop of `SelectProps` (from `@radix-ui/react-select`).

### `SelectGroup`

Accepts every prop of `SelectGroupProps` (from `@radix-ui/react-select`).

### `SelectValue`

Accepts every prop of `SelectValueProps` (from `@radix-ui/react-select`).

### `SelectTrigger`

The closed-state button. Renders a `SelectValue` (the current label) plus the chevron, which this wrapper supplies — don't add your own.

Also accepts every prop of the Radix `Select.Trigger` primitive (from `@radix-ui/react-select`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | `InputSize` | No | `"md"` | Height/padding scale, matching `Input`'s. |

### `SelectContent`

The open listbox, portaled to `<body>`. Defaults `position` to `"popper"` and `sideOffset` to `4`; the viewport scrolls with a plain scrollbar rather than Radix's scroll buttons.

Accepts every prop of the Radix `Select.Content` primitive (from `@radix-ui/react-select`).

### `SelectItem`

One selectable row. `value` is what the Select reports; `children` is the label shown both in the list and, once chosen, in the trigger.

Accepts every prop of the Radix `Select.Item` primitive (from `@radix-ui/react-select`).

### `SelectLabel`

A non-selectable heading for a `SelectGroup` of items.

Accepts every prop of the Radix `Select.Label` primitive (from `@radix-ui/react-select`).

### `SelectSeparator`

Accepts every prop of `SelectSeparatorProps` (from `@radix-ui/react-select`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Select.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Select.types.generated.md -->
_`Select` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Parts

| Part | What it does |
| --- | --- |
| `Select` | Root. Owns `value` / `onValueChange`, or `defaultValue`. |
| `SelectTrigger` | The closed-state button. Appends the chevron itself. |
| `SelectValue` | Renders the selected item's label, or `placeholder` when empty. |
| `SelectContent` | The open listbox, portaled to `<body>`. |
| `SelectItem` | One option. `value` is what's reported; `children` is the label. |
| `SelectGroup` / `SelectLabel` | A titled group of items. |
| `SelectSeparator` | A rule between groups. |

## Value and label

`SelectItem` carries both: `value` is stored, `children` is displayed. `SelectValue`
then reads the chosen item's children back into the trigger, so you don't
maintain a separate value→label map:

```tsx
<SelectTrigger><SelectValue placeholder="Choose a state" /></SelectTrigger>
<SelectContent>
	<SelectItem value="2">In progress</SelectItem>
</SelectContent>
```

An empty string is not a usable `value` — Radix reserves it for "nothing
selected", so use `placeholder` for the empty state instead of an empty-valued
item.

## Accessibility

- The trigger needs a label. Use [`Field`](./Input.md) with `htmlFor` pointing at
  the trigger's `id`, as the example does, or `aria-label`. Inside a `<NowForm>`
  field this is automatic instead — `SelectTrigger` picks up its
  `id`/`aria-describedby`/`aria-invalid` from the field's own
  [`FieldWrapper`](./FieldWrapper.md).
- Radix wires the combobox/listbox roles, type-ahead, arrow keys, Home/End, and
  Escape.
- The listbox is portaled to `<body>`, so it can't be clipped by an
  `overflow: hidden` ancestor. Nothing to configure.
- A disabled item stays in the list and is announced as unavailable, which is
  usually better than removing it. Removing it makes the list look wrong to
  someone who expected it.
- The viewport scrolls with a plain scrollbar rather than Radix's scroll buttons —
  a long list works, but see the guidance above about when to switch controls.
