# Popover

A non-modal panel anchored to a trigger, for small interactive content.

```ts
import {
	Popover,
	PopoverAnchor,
	PopoverClose,
	PopoverContent,
	PopoverHeader,
	PopoverTrigger,
} from "@servicenow/ui-react/Popover";
```

## When to use

- For a filter panel, a date picker, or a two-field edit attached to a control.
- Anywhere a [Dialog](./Dialog.md) would be too heavy — a popover doesn't block
  the page, and the user keeps their context.

Use a [Tooltip](./Tooltip.md) for a label and a [HoverCard](./HoverCard.md) for a
read-only preview. Both of those close on pointer-out, which makes them unusable
for anything the user has to click.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Popover.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Popover.example.tsx -->
```tsx
import { Button } from "@servicenow/ui-react/Button";
import { Field, Input } from "@servicenow/ui-react/Input";
import { MixerHorizontalIcon } from "@servicenow/ui-react/icons";
import {
	Popover,
	PopoverClose,
	PopoverContent,
	PopoverTrigger,
} from "@servicenow/ui-react/Popover";

export default function Example() {
	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="secondary" startIcon={<MixerHorizontalIcon />}>
					Filter
				</Button>
			</PopoverTrigger>

			<PopoverContent align="start">
				<div style={{ display: "grid", gap: 12, minWidth: 240 }}>
					<Field label="Assignment group" htmlFor="filter-group">
						<Input id="filter-group" placeholder="Network" />
					</Field>
					<div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
						<PopoverClose asChild>
							<Button variant="secondary" size="sm">
								Cancel
							</Button>
						</PopoverClose>
						<PopoverClose asChild>
							<Button size="sm">Apply</Button>
						</PopoverClose>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Popover.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Popover.props.generated.md -->
### `Popover`

Accepts every prop of `PopoverProps` (from `@radix-ui/react-popover`).

### `PopoverTrigger`

Accepts every prop of `PopoverTriggerProps` (from `@radix-ui/react-popover`).

### `PopoverClose`

Accepts every prop of `PopoverCloseProps` (from `@radix-ui/react-popover`).

### `PopoverAnchor`

Accepts every prop of `PopoverAnchorProps` (from `@radix-ui/react-popover`).

### `PopoverContent`

Also accepts every prop of the Radix `Popover.Content` primitive (from `@radix-ui/react-popover`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `arrow` | `boolean` | No | `true` | Draw the arrow pointing back at the trigger. |

### `PopoverHeader`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Popover.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Popover.types.generated.md -->
_`Popover` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Parts

| Part | What it does |
| --- | --- |
| `Popover` | Root. Owns `open` / `onOpenChange`. |
| `PopoverTrigger` | The control that opens it. Use `asChild`. |
| `PopoverContent` | The panel, portaled to `<body>`. Defaults `sideOffset` to `6` and draws an arrow. |
| `PopoverHeader` | Optional `<div>` title row across the top, divided from the content below. Put a `PopoverClose` in it for a close button. |
| `PopoverClose` | Closes it. Wrap your button with `asChild`. |
| `PopoverAnchor` | Positions the panel against a different element than the trigger. |

## Anchoring elsewhere

By default the panel is positioned against the trigger. `PopoverAnchor` decouples
the two — useful when a small button should open a panel aligned to the whole row
it sits in:

```tsx
<Popover>
	<PopoverAnchor asChild>
		<div className="row">
			<span>Assignment group</span>
			<PopoverTrigger asChild>
				<Button variant="bare" iconOnly aria-label="Edit">
					<Pencil1Icon />
				</Button>
			</PopoverTrigger>
		</div>
	</PopoverAnchor>
	<PopoverContent>…</PopoverContent>
</Popover>
```

## Accessibility

- Focus moves into the panel on open and returns to the trigger on close. Escape
  closes it, as does a click outside.
- Non-modal means the rest of the page stays interactive and in the tab order —
  correct for a filter panel, wrong for anything that must be resolved first. Use
  [Dialog](./Dialog.md) for that.
- The panel needs its own accessible name when it holds more than one control.
  Point at a heading inside it:

  ```tsx
  <PopoverContent aria-labelledby="filter-heading">
  	<h3 id="filter-heading">Filter</h3>
  	…
  </PopoverContent>
  ```

- Setting `arrow={false}` only removes the visual pointer; nothing about the
  semantics changes.
