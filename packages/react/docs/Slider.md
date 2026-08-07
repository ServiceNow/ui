# Slider

A draggable track for picking a number, or a range.

```ts
import { Slider } from "@servicenow/react-components/Slider";
```

## When to use

- For an approximate value on a bounded scale, where the *relative* position
  matters more than the exact figure — a threshold, an opacity, a date range.

When the exact number matters, an [Input](./Input.md) with `type="number"` is
faster to use and easier to get right. A slider that needs a readout beside it to
be usable is usually the wrong control.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Slider.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Slider.example.tsx -->
```tsx
import { Slider } from "@servicenow/react-components/Slider";
import { useState } from "react";

export default function Example() {
	const [threshold, setThreshold] = useState([80]);
	const [range, setRange] = useState([20, 60]);

	return (
		<div style={{ display: "grid", gap: 24, maxWidth: 360 }}>
			<div>
				<label htmlFor="threshold">Alert threshold: {threshold[0]}%</label>
				<Slider
					id="threshold"
					value={threshold}
					onValueChange={setThreshold}
					max={100}
					step={5}
				/>
			</div>

			{/* Two values in the array renders a range with two thumbs. */}
			<div>
				<span>
					Age in days: {range[0]}–{range[1]}
				</span>
				<Slider value={range} onValueChange={setRange} max={90} />
			</div>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Slider.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Slider.props.generated.md -->
`value` / `defaultValue` are arrays — one entry per thumb, so a two-element array renders a range slider. Falls back to `[50]` when neither is given.

Accepts every prop of the Radix `Slider.Root` primitive (from `@radix-ui/react-slider`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Slider.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Slider.types.generated.md -->
_`Slider` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Values are arrays

`value` and `defaultValue` are arrays, one entry per thumb — which is how a range
slider is expressed. With neither set, this wrapper falls back to `[50]` so a
single thumb still renders.

```tsx
{/* One thumb. */}
<Slider value={[threshold]} onValueChange={([next]) => setThreshold(next)} />

{/* Range — two thumbs, and they can't cross. */}
<Slider value={range} onValueChange={setRange} />
```

`onValueChange` fires on every movement, so throttle any expensive work — or use
`onValueCommit`, which fires once when the user lets go:

```tsx
<Slider value={range} onValueChange={setRange} onValueCommit={applyFilter} />
```

## Accessibility

- Each thumb gets `aria-label="Value 1"`, `"Value 2"`, … by default — placeholders
  that don't say what the value means. Override them:

  ```tsx
  <Slider value={range} aria-label="Age in days" />
  ```

  For a two-thumb range, the generated labels are what distinguish the ends, so
  name the slider on the root rather than replacing them.

- Arrow keys move by `step`, Page Up/Down by a larger jump, Home/End to the
  bounds. Set `step` to something meaningful — `step={5}` for a percentage beats
  100 arrow presses.
- Show the current value in text near the slider. A thumb position is not a value
  for someone who can't see it precisely, and it's not a value at all in a
  high-contrast or zoomed view.
- Touch targets: the thumb is small. Give the slider room in the layout rather
  than squeezing it into a dense row.
