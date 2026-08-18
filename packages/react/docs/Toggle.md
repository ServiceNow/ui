# Toggle

A two-state button, standalone or in a segmented group.

```ts
import {
	Toggle,
	ToggleGroup,
	ToggleGroupItem,
} from "@servicenow/react-components/Toggle";
```

## When to use

- `Toggle` for a single pressed/unpressed control in a toolbar — bold, mute, pin.
- `ToggleGroup` for a compact set of choices shown as segments — density,
  view mode, a filter chip row.

Use a [Switch](./Switch.md) for a labelled setting in a form or settings panel.
Toggles are toolbar controls: compact, usually icon-only, and read as buttons
rather than as fields.

A single-select `ToggleGroup` and a [RadioGroup](./RadioGroup.md) both pick one of
several. Prefer the radio group in forms, where the options need labels and the
group needs a legend; prefer the toggle group in chrome, where space is tight and
the options are icons or one-word labels.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Toggle.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Toggle.example.tsx -->
```tsx
import {
	FontBoldIcon,
	FontItalicIcon,
	ListBulletIcon,
} from "@radix-ui/react-icons";
import {
	Toggle,
	ToggleGroup,
	ToggleGroupItem,
} from "@servicenow/react-components/Toggle";
import { useState } from "react";

export default function Example() {
	const [bold, setBold] = useState(false);
	const [marks, setMarks] = useState<string[]>(["italic"]);
	const [density, setDensity] = useState("comfortable");

	return (
		<div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
			{/* Standalone two-state button. */}
			<Toggle pressed={bold} onPressedChange={setBold} aria-label="Bold">
				<FontBoldIcon />
			</Toggle>

			{/* Multi-select: `value` is an array. */}
			<ToggleGroup type="multiple" value={marks} onValueChange={setMarks}>
				<ToggleGroupItem value="bold" aria-label="Bold">
					<FontBoldIcon />
				</ToggleGroupItem>
				<ToggleGroupItem value="italic" aria-label="Italic">
					<FontItalicIcon />
				</ToggleGroupItem>
				<ToggleGroupItem value="list" aria-label="Bulleted list">
					<ListBulletIcon />
				</ToggleGroupItem>
			</ToggleGroup>

			{/* Single-select: `value` is a string, like a radio group. */}
			<ToggleGroup type="single" value={density} onValueChange={setDensity}>
				<ToggleGroupItem value="compact">Compact</ToggleGroupItem>
				<ToggleGroupItem value="comfortable">Comfortable</ToggleGroupItem>
			</ToggleGroup>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Toggle.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Toggle.props.generated.md -->
### `Toggle`

A standalone two-state button (bold, mute, …). Controlled via `pressed` / `onPressedChange`. For one-of-many or multi-select sets use `ToggleGroup` instead.

Accepts every prop of the Radix `Toggle.Root` primitive (from `@radix-ui/react-toggle`).

### `ToggleGroup`

A segmented set of `ToggleGroupItem`s. `type="single"` behaves like a radio group (`value` is a string); `type="multiple"` allows any combination (`value` is a string array).

Accepts every prop of the Radix `ToggleGroup.Root` primitive (from `@radix-ui/react-toggle-group`).

### `ToggleGroupItem`

One segment of a `ToggleGroup`, identified by its `value`.

Accepts every prop of the Radix `ToggleGroup.Item` primitive (from `@radix-ui/react-toggle-group`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Toggle.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Toggle.types.generated.md -->
_`Toggle` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## `type` changes the value shape

`ToggleGroup` requires `type`, and it decides how `value` is typed:

```tsx
{/* One at a time — `value` is a string. */}
<ToggleGroup type="single" value={density} onValueChange={setDensity}>

{/* Any combination — `value` is a string array. */}
<ToggleGroup type="multiple" value={marks} onValueChange={setMarks}>
```

With `type="single"`, deselecting gives you an empty string, so guard before
storing it:

```tsx
onValueChange={(next) => next && setDensity(next)}
```

## Accessibility

- `Toggle` renders `<button aria-pressed>`, and its state is announced as
  "pressed" / "not pressed".
- An icon-only toggle needs `aria-label` on every item — an unlabelled icon
  button announces as "button".
- A `ToggleGroup` has no name of its own. Give it `aria-label` so its purpose is
  announced before the segments:

  ```tsx
  <ToggleGroup type="single" aria-label="Row density" …>
  ```

- Arrow keys move between items in a group; Tab moves past the whole group.
- Pressed state is conveyed by colour and by `aria-pressed`. In a high-contrast
  view the colour difference can be subtle, so avoid groups where every option is
  an icon with no persistent indication of which is active.
