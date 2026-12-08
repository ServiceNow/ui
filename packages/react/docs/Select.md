# Select

A dropdown for picking one value from a list of options.

Wraps Radix `Select` as a set of parts. The trigger renders `<button role="combobox">` and the list renders `role="listbox"` in a portal.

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
} from "@servicenow/ui-react/Select";
```

## When to use

- For a choice field with a fixed list, such as state, priority, or assignment group.

Under about five options, [RadioGroup](./RadioGroup.md) shows every option without a click. For a long list, or a list that comes from a table, use [Typeahead](./Typeahead.md). For a menu of actions rather than a value, use [DropdownMenu](./DropdownMenu.md).

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Select.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Select.example.tsx -->
```tsx
import { Field } from "@servicenow/ui-react/Input";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
} from "@servicenow/ui-react/Select";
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

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | No | - |  |
| `open` | `boolean` | No | - |  |
| `defaultOpen` | `boolean` | No | - |  |
| `onOpenChange` | `(open: boolean) => void` | No | - |  |
| `dir` | `"ltr" \| "rtl"` | No | - |  |
| `name` | `string` | No | - |  |
| `autoComplete` | `string` | No | - |  |
| `disabled` | `boolean` | No | - |  |
| `required` | `boolean` | No | - |  |
| `form` | `string` | No | - |  |
| `value` | `string` | No | - |  |
| `defaultValue` | `string` | No | - |  |
| `onValueChange` | `(value: string) => void` | No | - |  |

### `SelectGroup`

Accepts every prop of `SelectGroupProps` (from `@radix-ui/react-select`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `SelectValue`

Accepts every prop of `SelectValueProps` (from `@radix-ui/react-select`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `placeholder` | `ReactNode` | No | - |  |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `SelectTrigger`

The closed-state button. Renders a `SelectValue` (the current label) plus the chevron, which this wrapper supplies — don't add your own.

Also accepts every prop of the Radix `Select.Trigger` primitive (from `@radix-ui/react-select`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | `InputSize` | No | `"md"` | Height/padding scale, matching `Input`'s. |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `SelectContent`

The open listbox, portaled to `<body>`. Defaults `position` to `"popper"` and `sideOffset` to `4`; the viewport scrolls with a plain scrollbar rather than Radix's scroll buttons.

Accepts every prop of the Radix `Select.Content` primitive (from `@radix-ui/react-select`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `forceMount` | `true` | No | - | Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries. |
| `onEscapeKeyDown` | `(event: KeyboardEvent) => void` | No | - | Event handler called when the escape key is down. Can be prevented. |
| `onPointerDownOutside` | `(event: PointerDownOutsideEvent) => void` | No | - | Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented. |
| `onCloseAutoFocus` | `(event: Event) => void` | No | - | Event handler called when auto-focusing on close. Can be prevented. |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | No | - |  |
| `sideOffset` | `number` | No | - |  |
| `align` | `"center" \| "start" \| "end"` | No | - |  |
| `alignOffset` | `number` | No | - |  |
| `arrowPadding` | `number` | No | - |  |
| `avoidCollisions` | `boolean` | No | - |  |
| `collisionBoundary` | `Element \| null \| (Element \| null)[]` | No | - |  |
| `collisionPadding` | `number \| Partial<Record<"top" \| "right" \| "bottom" \| "left", number>>` | No | - |  |
| `sticky` | `"partial" \| "always"` | No | - |  |
| `hideWhenDetached` | `boolean` | No | - |  |
| `updatePositionStrategy` | `"always" \| "optimized"` | No | - |  |
| `position` | `"item-aligned" \| "popper"` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `SelectItem`

One selectable row. `value` is what the Select reports; `children` is the label shown both in the list and, once chosen, in the trigger.

Accepts every prop of the Radix `Select.Item` primitive (from `@radix-ui/react-select`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `value` | `string` | Yes | - |  |
| `disabled` | `boolean` | No | - |  |
| `textValue` | `string` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `SelectLabel`

A non-selectable heading for a `SelectGroup` of items.

Accepts every prop of the Radix `Select.Label` primitive (from `@radix-ui/react-select`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `SelectSeparator`

Accepts every prop of `SelectSeparatorProps` (from `@radix-ui/react-select`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Select.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Select.types.generated.md -->
_`Select` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Anatomy

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Select.anatomy.generated.md) -->
<!-- The below content is automatically added from ./generated/Select.anatomy.generated.md -->
![Select anatomy: Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectLabel, SelectItem, SelectSeparator](./anatomy/Select.svg)

```text
<Select>                   value, defaultValue, onValueChange, open, onOpenChange, name, required, disabled
  <SelectTrigger>          size, aria-invalid
    <SelectValue />        placeholder · required
    chevron (rendered for you)
  <SelectContent>          position, sideOffset · controlled by SelectTrigger (aria-controls)
    viewport (rendered for you)
    <SelectGroup>          optional
      <SelectLabel />      names SelectGroup (aria-labelledby)
      <SelectItem>         value, disabled
        check indicator (rendered for you)
    <SelectSeparator />    optional
```

| Part | Renders | Class | Props | Notes |
| --- | --- | --- | --- | --- |
| `Select` | nothing |  | `value`, `defaultValue`, `onValueChange`, `open`, `onOpenChange`, `name`, `required`, `disabled` | Root. Renders no element. In a form it renders a hidden `<select>` that carries the value. |
| `SelectTrigger` | `<button role="combobox">` | `ds-select-trigger` | `size`, `aria-invalid` | The closed-state button. `className` and `ref` land on the button. It needs an accessible name from a `Field` label or `aria-label`. |
| `SelectValue` | `<span>` |  | `placeholder` | Required. Shows the selected item's text, or `placeholder` when nothing is selected. Without it, the trigger shows no text. |
| chevron (built-in) | `<span>` | `ds-select-trigger__icon` |  | Down arrow that `SelectTrigger` renders after its children. Don't add your own. |
| `SelectContent` | `<div role="listbox">` | `ds-select-content` | `position`, `sideOffset` | The open list. Portals to `<body>` and opens below the trigger. `position` defaults to `popper` and `sideOffset` to `4`. `className` and `ref` land on this `div`. Controlled by `SelectTrigger` (`aria-controls`). |
| viewport (built-in) | `<div>` | `ds-select-viewport` |  | Scrolls the items with a plain scrollbar after 10 rows. |
| `SelectGroup` | `<div role="group">` |  |  | Optional. Groups items under a `SelectLabel`. |
| `SelectLabel` | `<div>` | `ds-select-label` |  | Names the group. A plain `div` with an `id`, not a heading, and not selectable. Names `SelectGroup` (`aria-labelledby`). |
| `SelectItem` | `<div role="option">` | `ds-select-item` | `value`, `disabled` | One option. `value` is what `onValueChange` reports, and the children are the label shown in the list and in `SelectValue`. `value=""` throws. It can also sit directly in `SelectContent`. |
| check indicator (built-in) | `<span>` | `ds-select-item__indicator` |  | A check at the trailing edge. It renders only on the selected item. |
| `SelectSeparator` | `<div>` | `ds-select-separator` |  | Optional. A thin rule between items. Hidden from assistive technology (`aria-hidden`). |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Controlled and uncontrolled

Pass `value` and `onValueChange` to control the select, or `defaultValue` to leave it uncontrolled. `onValueChange` receives the chosen item's `value` as a `string`.

```tsx
<Select value={state} onValueChange={setState}>
	{/* … */}
</Select>
```

`SelectItem` carries both: `value` is stored, `children` is displayed. `SelectValue` reads the chosen item's children back into the trigger, so you keep no value-to-label map.

## Empty value and placeholder

An item with `value=""` throws in Radix 2.3.0. An empty string is the "nothing selected" state. If `value` is `""` or `undefined`, `SelectValue` shows its `placeholder`.

To let users clear the selection, set the controlled `value` back to `""` from your own control. Don't add an empty-valued item.

## Native forms

Inside a `<form>`, or with the `form` prop, Radix renders a hidden `<select aria-hidden>` that carries `name`, `required`, `disabled`, and the current value. The form submits `name=value` for the selected item. With no `name`, nothing is submitted.

`required` sets `aria-required` on the trigger and `required` on the hidden `<select>`.

## Accessibility

- The trigger needs a name. Use [`Field`](./Input.md) with `htmlFor` set to the trigger's `id`, as the example does, or `aria-label`.
- Inside a `<NowForm>` field, `SelectTrigger` takes `id`, `aria-describedby`, and `aria-invalid` from the `NowForm` field context. [`FieldWrapper`](./FieldWrapper.md) renders the label and hint. An explicit prop wins.
- Keyboard on the trigger: `Space`, `Enter`, `ArrowUp`, and `ArrowDown` open the list. Typing a character on the closed trigger selects the matching item and fires `onValueChange` without opening the list.
- Keyboard in the list: `ArrowUp`, `ArrowDown`, `Home`, and `End` move focus. `Space` and `Enter` select. `Escape` closes.
- A disabled `SelectItem` stays in the list with `aria-disabled`. Keep it when users expect the option to exist.
- The portal keeps the list from being clipped by an `overflow: hidden` ancestor.
- The viewport scrolls with a plain scrollbar. `SelectContent` renders no Radix scroll buttons.
