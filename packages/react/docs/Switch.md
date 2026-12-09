# Switch

An on/off control for a setting that takes effect immediately.

Wraps Radix `Switch.Root` and renders `<button role="switch">` with a sliding thumb.

```ts
import { Switch } from "@servicenow/ui-react/Switch";
```

## When to use

- For a setting that applies the moment it flips, such as live updates, a display preference, or a feature toggle.

If the change belongs to a form and lands on save, use a [Checkbox](./Checkbox.md). For a two-state button in a toolbar (bold, italic), use [Toggle](./Toggle.md).

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Switch.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Switch.example.tsx -->
```tsx
import { Switch } from "@servicenow/ui-react/Switch";
import { useState } from "react";

export default function Example() {
	const [live, setLive] = useState(true);

	return (
		<div style={{ display: "grid", gap: 8 }}>
			{/* Takes effect immediately — no Save button involved. */}
			<Switch label="Live updates" checked={live} onCheckedChange={setLive} />

			<Switch label="Group by assignment group" defaultChecked={false} />
			<Switch label="Managed by policy" defaultChecked disabled />
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- PROPS-EXPLORER attrs="label:text='Email notifications' disabled:boolean defaultChecked:boolean" -->

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Switch.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Switch.props.generated.md -->
Also accepts every prop of the Radix `Switch.Root` primitive (from `@radix-ui/react-switch`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `React.ReactNode` | No | - | Text rendered in a `<label>` wired to the switch, so clicking it toggles. Omit to render the bare switch and supply your own label. |
| `defaultChecked` | `boolean` | No | - |  |
| `asChild` | `boolean` | No | - |  |
| `checked` | `boolean` | No | - |  |
| `required` | `boolean` | No | - |  |
| `onCheckedChange` | `(checked: boolean) => void` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Switch.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Switch.types.generated.md -->
_`Switch` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props notes

- `className` and `ref` (`HTMLButtonElement`) land on `<button class="ds-switch">`, not on the label row.
- Other props pass to the Radix root: `checked`, `defaultChecked`, `onCheckedChange`, `disabled`, `required`, `name`, `value`, `form`.
- If `label` is `undefined`, the component renders the bare button. Any other value renders `<label class="ds-switch-row">` around the button and a `<span>` with the text.

## Controlled and uncontrolled

Pass `checked` and `onCheckedChange` to control the switch, or `defaultChecked` to leave it uncontrolled (default `false`). `onCheckedChange` receives a plain `boolean`. There is no indeterminate state.

```tsx
<Switch label="Live updates" checked={live} onCheckedChange={setLive} />
```

## Labels

If you pass `label`, the component renders `<label htmlFor={id}>` using your `id` or a `useId()` value. Clicking the text toggles the switch.

Name the thing being switched, not the current state. Use "Live updates", not "Turn on live updates". A state-based label contradicts the switch as soon as it flips.

## Native forms

Inside a `<form>`, or with `form`, Radix renders a hidden `<input type="checkbox">` carrying `name`, `value`, `required`, and `disabled`. A switch that is on submits `name=value`, and `value` defaults to `"on"`. An off switch submits nothing. Without `name`, nothing is submitted.

## Async changes

A switch implies the change is already done. If the action can fail, disable the switch while it is in flight and revert on failure:

```tsx
<Switch
	label="Notifications"
	checked={enabled}
	disabled={saving}
	onCheckedChange={async (next) => {
		setEnabled(next);
		try {
			await save(next);
		} catch {
			setEnabled(!next); // put it back
		}
	}}
/>
```

## Accessibility

- Every switch needs a name: `label`, or `aria-label` / `aria-labelledby` on the bare control.
- The button sets `role="switch"` and `aria-checked="true"` or `"false"`. `required` sets `aria-required`.
- `Space` and `Enter` both toggle the switch, because the control is a native `<button>`.
- With `disabled`, the button is natively disabled and the label row gets `data-disabled`.
- In a dense list, give each row a visible label. Knob position alone is hard to read at a glance and under zoom.
