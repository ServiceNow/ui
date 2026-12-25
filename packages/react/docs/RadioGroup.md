# RadioGroup

A set of options where the user picks one, with every option visible at once.

Wraps Radix `RadioGroup` and renders `<div role="radiogroup">` containing `<button role="radio">` items.

## When to use

- For 2 to 5 exclusive options where seeing them side by side helps the choice, such as impact, urgency, or contact preference.

Past about five options, use [Select](./Select.md). For a list that comes from a table, use [Typeahead](./Typeahead.md). For non-exclusive options, use [Checkbox](./Checkbox.md).

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/RadioGroup.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/RadioGroup.example.tsx -->
```tsx
import { RadioGroup, RadioGroupItem } from "@servicenow/ui-react/RadioGroup";
import { useState } from "react";

export default function Example() {
	const [impact, setImpact] = useState("2");

	return (
		<div style={{ display: "grid", gap: 24 }}>
			<fieldset style={{ border: 0, padding: 0 }}>
				<legend>Impact</legend>
				<RadioGroup value={impact} onValueChange={setImpact}>
					<RadioGroupItem value="1" label="High — the whole site is affected" />
					<RadioGroupItem value="2" label="Medium — one team is affected" />
					<RadioGroupItem value="3" label="Low — one person is affected" />
				</RadioGroup>
			</fieldset>

			<fieldset style={{ border: 0, padding: 0 }}>
				<legend>Contact preference</legend>
				<RadioGroup defaultValue="email" orientation="horizontal">
					<RadioGroupItem value="email" label="Email" />
					<RadioGroupItem value="phone" label="Phone" />
					<RadioGroupItem value="none" label="Don't contact me" disabled />
				</RadioGroup>
			</fieldset>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/RadioGroup.props.generated.md) -->
<!-- The below content is automatically added from ./generated/RadioGroup.props.generated.md -->
### `RadioGroup`

The group wrapper. Owns the selected `value` and the arrow-key roving focus shared by its `RadioGroupItem` children. Defaults `orientation` to `"vertical"`, which also drives the stacked vs. inline layout.

Accepts every prop of the Radix `Radio.Root` primitive (from `@radix-ui/react-radio-group`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `defaultValue` | `string` | No | - |  |
| `dir` | `"ltr" \| "rtl"` | No | - |  |
| `asChild` | `boolean` | No | - |  |
| `value` | `string \| null` | No | - |  |
| `onValueChange` | `(value: string) => void` | No | - |  |
| `disabled` | `boolean` | No | - |  |
| `orientation` | `"horizontal" \| "vertical"` | No | - |  |
| `name` | `string` | No | - |  |
| `loop` | `boolean` | No | - |  |
| `required` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `RadioGroupItem`

Also accepts every prop of the Radix `Radio.Item` primitive (from `@radix-ui/react-radio-group`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `React.ReactNode` | No | - | Text rendered in a `<label>` wired to the radio, so clicking it selects. Omit to render the bare radio and supply your own label. |
| `asChild` | `boolean` | No | - |  |
| `value` | `string` | Yes | - |  |
| `checked` | `boolean` | No | - |  |
| `required` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/RadioGroup.types.generated.md) -->
<!-- The below content is automatically added from ./generated/RadioGroup.types.generated.md -->
_`RadioGroup` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props notes

- `RadioGroup` renders `<div class="ds-radio-group">`. `className` and `ref` (`HTMLDivElement`) land there. All Radix root props pass through: `value`, `defaultValue`, `onValueChange`, `name`, `required`, `disabled`, `dir`, `loop`.
- `RadioGroupItem` renders `<button role="radio" class="ds-radio">`. `className` and `ref` (`HTMLButtonElement`) land on the button. `value` is required.
- If `label` is `undefined`, the item renders the bare button. Any other value renders `<label class="ds-radio-row">`.

## Controlled and uncontrolled

Pass `value` and `onValueChange` to control the group, or `defaultValue` to leave it uncontrolled. `onValueChange` receives the selected item's `value` as a `string`.

With neither `value` nor `defaultValue`, no option is selected. The group has no way to clear a selection afterward in uncontrolled mode.

## Orientation

`orientation` defaults to `"vertical"`. It sets `aria-orientation` and adds `ds-radio-group--horizontal` for the inline layout. It also picks which arrow keys move focus: `ArrowUp` and `ArrowDown` when vertical, `ArrowLeft` and `ArrowRight` when horizontal. The other pair does nothing, so a vertical group ignores `ArrowLeft`.

```tsx
<RadioGroup orientation="horizontal">
	<RadioGroupItem value="email" label="Email" />
	<RadioGroupItem value="phone" label="Phone" />
</RadioGroup>
```

Use `"horizontal"` only for two or three short labels.

## Labels

If you pass `label` to `RadioGroupItem`, the item renders `<label htmlFor={id}>` around the button and the text. It uses your `id` or a `useId()` value. Clicking the text selects the option.

## Native forms

Inside a `<form>`, Radix renders a hidden `<input type="radio">` per item. Set `name` on `RadioGroup` so the selected `value` submits as `name=value`. With no `name`, nothing is submitted. `required` on the group sets `aria-required` and goes to the hidden inputs.

## Accessibility

- `RadioGroup` renders no visible name. Wrap it in a `<fieldset>` with a `<legend>`, as in the example, or set `aria-labelledby` to a visible heading. Inside a [`Field`](./Input.md#field-and-input) or a `FieldWrapper`, it takes the field's label through `aria-labelledby`.
- `Tab` moves focus into the group (to the selected item, or the first enabled item if none is selected) and out again. It does not step between options.
- Arrow keys move focus and select the focused item. Focus wraps from the last item to the first (`loop` defaults to `true`).
- Arrow keys skip disabled items. `Space` selects the focused item. `Enter` does nothing, so it never submits the form.
- An unselected group means the user has not answered. Don't preselect a default only to pass validation.
- Disable individual options instead of hiding them when the reason is situational.
