# Slider

A track-and-thumb control for picking a number or a range.

Wraps Radix `Slider.Root`. Renders a `<span class="ds-slider">` track with one `<span role="slider">` thumb per value.

```ts
import { Slider } from "@servicenow/ui-react/Slider";
```

## When to use

- For an approximate value on a bounded scale, where relative position matters more than the exact figure: a threshold, an opacity, an age range.

If the exact number matters, use an [Input](./Input.md) with `type="number"`. Pair a slider with a text readout of its current value.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Slider.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Slider.example.tsx -->
```tsx
import { Slider } from "@servicenow/ui-react/Slider";
import { useState } from "react";

export default function Example() {
	const [threshold, setThreshold] = useState([80]);
	const [range, setRange] = useState([20, 60]);

	return (
		<div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 480 }}>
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
`value` / `defaultValue` are arrays, one entry per thumb, so a two-element array renders a range slider. With neither set, one thumb renders at `min`.

Also accepts every prop of the Radix `Slider.Root` primitive (from `@radix-ui/react-slider`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `thumbLabels` | `string[]` | No | - | Accessible name per thumb, index-aligned with `value`/`defaultValue`. Name both ends of a range with this (`["Minimum age", "Maximum age"]`). |
| `label` | `React.ReactNode` | No | - | Visible label rendered above the slider. A single thumb takes its accessible name from it (an explicit `aria-label` / `aria-labelledby` still wins); a range is grouped under it, and each thumb keeps its own name from `thumbLabels`. Omit to render the bare slider. |
| `form` | `string` | No | - |  |
| `defaultValue` | `number[]` | No | - |  |
| `dir` | `"ltr" \| "rtl"` | No | - |  |
| `asChild` | `boolean` | No | - |  |
| `value` | `number[]` | No | - |  |
| `onValueChange` | `(value: number[]) => void` | No | - |  |
| `disabled` | `boolean` | No | - |  |
| `orientation` | `"horizontal" \| "vertical"` | No | - |  |
| `name` | `string` | No | - |  |
| `max` | `number` | No | - |  |
| `min` | `number` | No | - |  |
| `inverted` | `boolean` | No | - |  |
| `step` | `number` | No | - |  |
| `minStepsBetweenThumbs` | `number` | No | - |  |
| `onValueCommit` | `(value: number[]) => void` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Slider.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Slider.types.generated.md -->
_`Slider` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props notes

- `className` and `ref` (`HTMLSpanElement`) land on the root `<span class="ds-slider">`. Other props pass to Radix `Slider.Root`: `min` (0), `max` (100), `step` (1), `disabled`, `orientation`, `dir`, `inverted`, `minStepsBetweenThumbs`, `name`, `form`.
- If `label` is `undefined`, the component renders the bare slider. Otherwise it wraps the slider in `<div class="ds-slider-field">` with a `<span class="ds-slider-field__label">`.

## Values are arrays

`value` and `defaultValue` are `number[]`, one entry per thumb. Two entries make a range slider. `onValueChange` and `onValueCommit` receive a `number[]`.

With neither `value` nor `defaultValue`, the slider renders one thumb at `min` (not at 50).

```tsx
{/* One thumb. */}
<Slider value={[threshold]} onValueChange={([next]) => setThreshold(next)} />

{/* Range: two thumbs. Radix keeps the values sorted ascending. */}
<Slider value={range} onValueChange={setRange} />
```

`onValueChange` fires on every movement. For expensive work, use `onValueCommit`, which fires once when the user releases the thumb or finishes a keyboard step:

```tsx
<Slider value={range} onValueChange={setRange} onValueCommit={applyFilter} />
```

## Native forms

Inside a `<form>`, or with `form`, each thumb renders a hidden `<input>` (`display: none`) with its value.

- If you set `name` on a single-thumb slider, the form submits `name=value`.
- If you set `name` on a range slider, each thumb submits `name[]=value`.
- Without `name`, nothing is submitted.

## Accessibility

- Radix puts `role="slider"` on each thumb, so the thumb is what assistive tech announces. A thumb with no name gets the placeholder `aria-label` `Value 1`, `Value 2`, and so on.
- `label` renders a visible label above the track. A single thumb takes its name from it. An explicit `aria-label` or `aria-labelledby` wins over `label`. For a thumb, `thumbLabels[i]` also wins over `label`.

  ```tsx
  <Slider value={age} label="Age in days" />
  ```

- For a range, name each thumb with `thumbLabels` (index-aligned with the values). `label` then names a `role="group"` wrapper around the thumbs.

  ```tsx
  <Slider
    value={range}
    label="Age range"
    thumbLabels={["Minimum age", "Maximum age"]}
  />
  ```

- Keyboard: arrow keys move the focused thumb by `step`. `Shift` plus an arrow key, `PageUp`, and `PageDown` move by 10 times `step`. `Home` moves the first thumb to `min` and `End` moves the last thumb to `max`, whichever thumb has focus. Set `step` to a meaningful size, such as `step={5}` for a percentage.
- Show the current value as text near the slider. Thumb position alone does not convey a precise value.
- The thumb is small. Leave room in the layout for touch input.
