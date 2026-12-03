# Popover

A non-modal panel anchored to a trigger, for interactive content.

Wraps Radix `Popover` and renders `<div role="dialog">` in a portal.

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
- Where a [Dialog](./Dialog.md) would block more than the task needs. A popover leaves the page usable, so the user keeps their context.

Use a [Tooltip](./Tooltip.md) for a label and a [HoverCard](./HoverCard.md) for a read-only preview. Both close on pointer-out, so neither works for content the user has to click.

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

Notes:

- `PopoverContent` renders the portal for you and defaults `sideOffset` to `6`. `side`, `align` and the other Radix content props pass through.
- `className` and `ref` on `PopoverContent` reach the panel `<div>`, which carries `ds-panel` and `ds-popover-content`. It has `max-width: 24rem`.
- `arrow` only toggles the visual pointer. It doesn't change semantics.

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Popover.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Popover.types.generated.md -->
_`Popover` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Parts

| Part | What it does |
| --- | --- |
| `Popover` | Root. Takes `open`, `defaultOpen`, `onOpenChange` and `modal` (default `false`). |
| `PopoverTrigger` | The control that opens the popover. Use `asChild`. Sets `aria-haspopup="dialog"` and `aria-expanded`. |
| `PopoverContent` | The panel. Adds the portal and an arrow (`arrow`, default `true`). |
| `PopoverHeader` | Optional `<div>` title row across the top, divided from the content below. |
| `PopoverClose` | Closes the popover. Wrap your button with `asChild`. Put it in `PopoverHeader` for a close button. |
| `PopoverAnchor` | Positions the panel against a different element than the trigger. |

## Controlled and uncontrolled

Without `open`, Radix tracks the state and `PopoverTrigger` toggles the popover. With `open`, you own the state. `onOpenChange` reports every close request: Escape, an outside click, focus leaving, and `PopoverClose`.

```tsx
const [open, setOpen] = useState(false);

<Popover open={open} onOpenChange={setOpen}>
	<PopoverTrigger asChild>
		<Button>Filter</Button>
	</PopoverTrigger>
	<PopoverContent>{/* … */}</PopoverContent>
</Popover>;
```

## Anchoring elsewhere

By default, `PopoverContent` positions itself against `PopoverTrigger`. `PopoverAnchor` decouples the two. If a button should open a panel aligned to the whole row it sits in, use it:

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
	<PopoverContent>{/* … */}</PopoverContent>
</Popover>
```

## Accessibility

- On open, focus moves to the first tabbable element in the panel that is not a link. If there is none, the panel itself takes focus. Radix skips links for initial focus.
- Escape and a click outside the panel close the popover.
- On close, focus returns to the trigger. If the popover closed because the user clicked another focusable element outside, focus stays there.
- By default, `Popover` is non-modal. It doesn't trap focus. The rest of the page stays interactive and in the tab order. That suits a filter panel. For content that must be resolved first, use [Dialog](./Dialog.md).
- If you set `modal` on `Popover`, Radix traps focus, hides the rest of the page from assistive technology, and blocks outside pointer interaction.
- When the panel holds more than one control, give it an accessible name. Point at a heading inside it:

  ```tsx
  <PopoverContent aria-labelledby="filter-heading">
  	<h3 id="filter-heading">Filter</h3>
  	{/* … */}
  </PopoverContent>
  ```
