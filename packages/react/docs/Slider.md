# Slider

A draggable track for picking a number, or a range.

```ts
import { Slider } from "@servicenow/nui-react/Slider";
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
import { Slider } from "@servicenow/nui-react/Slider";
import { useState } from "react";

export default function Example() {
	const [threshold, setThreshold] = useState([80]);
	const [range, setRange] = useState([20, 60]);

	return (
		<div style={{ display: "grid", gap: 24, maxWidth: 360 }}>
			<Slider
				label={`Alert threshold: ${threshold[0]}%`}
				value={threshold}
				onValueChange={setThreshold}
				max={100}
				step={5}
			/>

			{/* Two values in the array renders a range with two thumbs. */}
			<Slider
				label={`Age in days: ${range[0]}–${range[1]}`}
				thumbLabels={["Minimum age", "Maximum age"]}
				value={range}
				onValueChange={setRange}
				max={90}
			/>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Slider.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Slider.props.generated.md -->
`value` / `defaultValue` are arrays — one entry per thumb, so a two-element array renders a range slider. Falls back to `[50]` when neither is given.

Also accepts every prop of the Radix `Slider.Root` primitive (from `@radix-ui/react-slider`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `thumbLabels` | `string[]` | No | - | Accessible name per thumb, index-aligned with `value`/`defaultValue`. Name both ends of a range with this (`["Minimum age", "Maximum age"]`). |
| `label` | `React.ReactNode` | No | - | Visible label rendered above the slider. A single thumb takes its accessible name from it (an explicit `aria-label` / `aria-labelledby` still wins); a range is grouped under it, and each thumb keeps its own name from `thumbLabels`. Omit to render the bare slider. |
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

- Name the slider. Radix puts `role="slider"` on the thumb, so the thumb is what
  assistive tech announces — an unnamed slider falls back to the placeholder
  `aria-label="Value 1"`, `"Value 2"`, …, which says nothing about what the value
  means. `label` renders a visible label above the track, and a single-thumb
  slider takes its name from it:

  ```tsx
  <Slider value={age} label="Age in days" />
  ```

  With no visible label, pass `aria-label` (or `aria-labelledby`) instead; either
  one takes precedence over `label`. For a range, name each end with
  `thumbLabels` — the placeholders only tell a screen-reader user which thumb
  they are on, not what it controls. `label` then names the group the two
  thumbs belong to:

  ```tsx
  <Slider
    value={range}
    label="Age range"
    thumbLabels={["Minimum age", "Maximum age"]}
  />
  ```

- Arrow keys move by `step`, Page Up/Down by a larger jump, Home/End to the
  bounds. Set `step` to something meaningful — `step={5}` for a percentage beats
  100 arrow presses.
- Show the current value in text near the slider. A thumb position is not a value
  for someone who can't see it precisely, and it's not a value at all in a
  high-contrast or zoomed view.
- Touch targets: the thumb is small. Give the slider room in the layout rather
  than squeezing it into a dense row.
