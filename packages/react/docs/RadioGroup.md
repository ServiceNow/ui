# RadioGroup

A set of mutually exclusive options, all visible at once.

```ts
import { RadioGroup, RadioGroupItem } from "@servicenow/react-components/RadioGroup";
```

## When to use

- For 2–5 exclusive options where seeing them side by side helps the choice —
  impact, urgency, contact preference.

Past about five options, use [Select](./Select.md); past a few dozen, use
[Typeahead](./Typeahead.md). For non-exclusive options use
[Checkbox](./Checkbox.md).

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/RadioGroup.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/RadioGroup.example.tsx -->
```tsx
import {
	RadioGroup,
	RadioGroupItem,
} from "@servicenow/react-components/RadioGroup";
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

### `RadioGroupItem`

Also accepts every prop of the Radix `Radio.Item` primitive (from `@radix-ui/react-radio-group`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `React.ReactNode` | No | - | Text rendered in a `<label>` wired to the radio, so clicking it selects. Omit to render the bare radio and supply your own label. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/RadioGroup.types.generated.md) -->
<!-- The below content is automatically added from ./generated/RadioGroup.types.generated.md -->
_`RadioGroup` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Orientation

`orientation` defaults to `"vertical"` and drives both the layout and which arrow
keys move the selection. Use `"horizontal"` only for two or three short labels:

```tsx
<RadioGroup orientation="horizontal">
	<RadioGroupItem value="email" label="Email" />
	<RadioGroupItem value="phone" label="Phone" />
</RadioGroup>
```

## Labels

`label` on `RadioGroupItem` wraps the control and text in a `<label>` with a generated
id, so clicking the text selects the option. Omit it to render the bare radio and
supply your own label.

## Accessibility

- The group needs a name of its own, and `RadioGroup` doesn't render one. Wrap it
  in a `<fieldset>` with a `<legend>`, as in the example above, or point
  `aria-labelledby` at a visible heading. Without that, each option announces with
  no idea what question it answers.
- Arrow keys move **and select** within the group — that's the platform radio
  behaviour, and Radix implements it. Tab moves past the whole group, not between
  options.
- An unselected group means the user hasn't answered. Don't pre-select a default
  to dodge validation unless that default is genuinely the right answer.
- Disable individual options rather than hiding them when the reason is
  situational — a vanishing option looks like a bug.
