# Switch

A toggle that takes effect immediately.

```ts
import { Switch } from "@servicenow/react-components/Switch";
```

## When to use

- For a setting that applies the moment it's flipped — live updates, a display
  preference, a feature toggle.

Use a [Checkbox](./Checkbox.md) when the change is part of a form and only lands
on save. That distinction is the whole reason both exist: a switch promises
immediacy, and a switch inside a form that needs saving breaks that promise.

For a two-state *button* in a toolbar (bold, italic), use
[Toggle](./Toggle.md).

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Switch.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Switch.example.tsx -->
```tsx
import { Switch } from "@servicenow/react-components/Switch";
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

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Switch.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Switch.props.generated.md -->
Also accepts every prop of the Radix `Switch.Root` primitive (from `@radix-ui/react-switch`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `React.ReactNode` | No | - | Text rendered in a `<label>` wired to the switch, so clicking it toggles. Omit to render the bare switch and supply your own label. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Switch.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Switch.types.generated.md -->
_`Switch` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Labels

`label` wraps the switch and text in a `<label>` with a generated id, so clicking
the text toggles it. Unlike [Checkbox](./Checkbox.md), `onCheckedChange` hands you
a plain `boolean` — there's no indeterminate state.

```tsx
<Switch label="Live updates" checked={live} onCheckedChange={setLive} />
```

Label it for the thing being switched, not for the current state: "Live updates",
not "Turn on live updates". The switch's position already conveys on or off, and a
state-based label contradicts itself as soon as it's flipped.

## Async changes

Because a switch implies the change is already done, an action that can fail needs
handling. Disable while in flight and revert on failure:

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

- Every switch needs a name: `label`, or `aria-label` / `aria-labelledby`.
- It renders `<button role="switch">` with `aria-checked`, so it announces as "on"
  or "off" rather than "checked".
- Space and Enter both toggle it.
- Don't rely on the knob's position alone in a dense list. A visible label per row
  keeps it readable at a glance and under zoom.
