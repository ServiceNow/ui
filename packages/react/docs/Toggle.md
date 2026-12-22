# Toggle

A button that stays pressed or unpressed, alone or in a group.

Wraps Radix `Toggle` and `ToggleGroup`. `Toggle` renders `<button aria-pressed>`, and `ToggleGroup` renders a `role="group"` of toggle buttons.

## When to use

- `Toggle` for a single pressed/unpressed control in a toolbar, such as bold, mute, or pin.
- `ToggleGroup` for a compact set of segments, such as density, view mode, or a row of filter chips.

For a labelled setting in a form or settings panel, use a [Switch](./Switch.md). Toggles are toolbar controls: compact, usually icon-only, and read as buttons rather than fields.

A single-select `ToggleGroup` and a [RadioGroup](./RadioGroup.md) both pick one of several. Use the radio group in forms, where options need labels and the group needs a legend. Use the toggle group in tight chrome, where options are icons or one-word labels.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Toggle.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Toggle.example.tsx -->
```tsx
import {
	FontBoldIcon,
	FontItalicIcon,
	ListBulletIcon,
} from "@servicenow/ui-react/icons";
import {
	Toggle,
	ToggleGroup,
	ToggleGroupItem,
} from "@servicenow/ui-react/Toggle";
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

<!-- PROPS-EXPLORER children="Bold" attrs="defaultPressed:boolean disabled:boolean" -->

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Toggle.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Toggle.props.generated.md -->
### `Toggle`

A standalone two-state button (bold, mute, …). Controlled via `pressed` / `onPressedChange`. For one-of-many or multi-select sets use `ToggleGroup` instead.

Accepts every prop of the Radix `Toggle.Root` primitive (from `@radix-ui/react-toggle`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `pressed` | `boolean` | No | - | The controlled state of the toggle. |
| `defaultPressed` | `boolean` | No | - | The state of the toggle when initially rendered. Use `defaultPressed` if you do not need to control the state of the toggle. |
| `onPressedChange` | `(pressed: boolean) => void` | No | - | The callback that fires when the state of the toggle changes. |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `ToggleGroup`

A segmented set of `ToggleGroupItem`s. `type="single"` behaves like a radio group (`value` is a string); `type="multiple"` allows any combination (`value` is a string array).

Accepts every prop of the Radix `ToggleGroup.Root` primitive (from `@radix-ui/react-toggle-group`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `defaultValue` | `string \| string[]` | No | - | The value of the item that is pressed when initially rendered. Use `defaultValue` if you do not need to control the state of a toggle group. |
| `dir` | `"ltr" \| "rtl"` | No | - |  |
| `asChild` | `boolean` | No | - |  |
| `type` | `"single" \| "multiple"` | Yes | - |  |
| `value` | `string \| string[]` | No | - | The controlled stateful value of the item that is pressed. |
| `onValueChange` | `((value: string) => void) \| ((value: string[]) => void)` | No | - | The callback that fires when the value of the toggle group changes. |
| `disabled` | `boolean` | No | - | Whether the group is disabled from user interaction. |
| `orientation` | `"horizontal" \| "vertical"` | No | - |  |
| `loop` | `boolean` | No | - |  |
| `rovingFocus` | `boolean` | No | - | Whether the group should maintain roving focus of its buttons. |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `ToggleGroupItem`

One segment of a `ToggleGroup`, identified by its `value`.

Accepts every prop of the Radix `ToggleGroup.Item` primitive (from `@radix-ui/react-toggle-group`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `value` | `string` | Yes | - | A string value for the toggle group item. All items within a toggle group should use a unique value. |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Toggle.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Toggle.types.generated.md -->
_`Toggle` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Where props land

| Component | Renders | `className` / `ref` land on |
| --- | --- | --- |
| `Toggle` | `<button type="button" class="ds-toggle" aria-pressed>` | The button. |
| `ToggleGroup` | `<div role="group" class="ds-toggle-group">` | The div. |
| `ToggleGroupItem` | `<button class="ds-toggle">`: `role="radio"` and `aria-checked` with `type="single"`, `aria-pressed` with `type="multiple"` | The button. |

All other props pass to the matching Radix part.

## Controlled and uncontrolled `Toggle`

Pass `pressed` and `onPressedChange` to control the button, or `defaultPressed` (default `false`). `onPressedChange` receives a `boolean`. `Toggle` has no `value` and submits nothing with a form.

```tsx
<Toggle pressed={bold} onPressedChange={setBold} aria-label="Bold">
	<FontBoldIcon />
</Toggle>
```

## `type` changes the value shape

`ToggleGroup` requires `type`, and it decides the type of `value`, `defaultValue`, and `onValueChange`:

```tsx
{/* One at a time: `value` is a string. */}
<ToggleGroup type="single" value={density} onValueChange={setDensity}>

{/* Any combination: `value` is a string array. */}
<ToggleGroup type="multiple" value={marks} onValueChange={setMarks}>
```

With `type="single"`, pressing the active item deselects it and `onValueChange` receives `""`. Guard before storing it if the group must always have a value:

```tsx
onValueChange={(next) => next && setDensity(next)}
```

If you pass a controlled `value`, the group stays on the value you hold.

## Accessibility

- `Toggle` and `type="multiple"` items render `aria-pressed="true"` or `"false"`.
- `type="single"` items render `role="radio"` with `aria-checked`, and no `aria-pressed`. The group then reads like a radio group.
- In tests, query the items by the role they have. `getByRole("button", { name })` does not find a `type="single"` item. Use `getByRole("radio", { name })` and check `aria-checked`. For `Toggle` and `type="multiple"` items, use `getByRole("button", { name })` and check `aria-pressed`. In both types, the group itself has `role="group"`.
- An icon-only item needs `aria-label`. Without it, the button has no name.
- `ToggleGroup` has no name of its own. Give it `aria-label` so its purpose is announced before the segments:

  ```tsx
  <ToggleGroup type="single" aria-label="Row density" /* … */>
  ```

- Keyboard in a group: `Tab` enters and leaves the group as one stop. Arrow keys move focus between items, and focus wraps at the ends (`loop` defaults to `true`). `Space` or `Enter` presses the focused item.
- Don't rely on color alone for pressed state. In high-contrast views the difference can be subtle, so avoid icon-only groups that give no other cue for the active item.
