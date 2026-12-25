# Popover

A non-modal panel anchored to a trigger, for interactive content.

Wraps Radix `Popover` and renders `<div role="dialog">` in a portal.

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
	PopoverFooter,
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
				<div style={{ minWidth: 240 }}>
					<Field label="Assignment group" htmlFor="filter-group">
						<Input id="filter-group" placeholder="Network" />
					</Field>
				</div>
				<PopoverFooter>
					<PopoverClose asChild>
						<Button variant="secondary" size="sm">
							Cancel
						</Button>
					</PopoverClose>
					<PopoverClose asChild>
						<Button size="sm">Apply</Button>
					</PopoverClose>
				</PopoverFooter>
			</PopoverContent>
		</Popover>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Anatomy

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Popover.anatomy.generated.md) -->
<!-- The below content is automatically added from ./generated/Popover.anatomy.generated.md -->
![Popover anatomy: Popover, PopoverTrigger, PopoverAnchor, PopoverContent, PopoverHeader, PopoverClose, PopoverFooter](./anatomy/Popover.svg)

```text
<Popover>
  <PopoverTrigger />
  <PopoverAnchor />      optional
  <PopoverContent>       controlled by PopoverTrigger (aria-controls)
    <PopoverHeader />    optional
    <PopoverClose />     optional
    <PopoverFooter />    optional
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Popover.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Popover.props.generated.md -->
### `Popover`

Root. Renders no element. `modal` defaults to `false`, so the page stays interactive.

Accepts every prop of `PopoverProps` (from `@radix-ui/react-popover`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | No | - |  |
| `open` | `boolean` | No | - |  |
| `defaultOpen` | `boolean` | No | - |  |
| `onOpenChange` | `(open: boolean) => void` | No | - |  |
| `modal` | `boolean` | No | - |  |

### `PopoverTrigger`

Renders `<button>`. The control that opens the popover. Use `asChild` to keep your own button. It sets `aria-haspopup="dialog"` and `aria-expanded`.

Accepts every prop of `PopoverTriggerProps` (from `@radix-ui/react-popover`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `PopoverClose`

Renders `<button>`. Optional. Closes the popover. Wrap your button with `asChild`. It works anywhere in `PopoverContent`; put it in `PopoverHeader` for a corner close button.

Accepts every prop of `PopoverCloseProps` (from `@radix-ui/react-popover`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `PopoverAnchor`

Renders `<div>`. Optional. Positions the panel against this element instead of the trigger. Use it to align the panel to a whole row.

Accepts every prop of `PopoverAnchorProps` (from `@radix-ui/react-popover`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `virtualRef` | `RefObject<Measurable>` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `PopoverContent`

Renders `<div role="dialog">` with the class `ds-popover-content`. The panel. Portals to `<body>` and defaults `sideOffset` to `6`. Give it `aria-labelledby` when it holds more than one control. It is `max-width: 24rem`. Controlled by `PopoverTrigger` (`aria-controls`).

Also accepts every prop of the Radix `Popover.Content` primitive (from `@radix-ui/react-popover`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `hideArrow` | `boolean` | No | - | Hide the arrow pointing back at the trigger. |
| `asChild` | `boolean` | No | - |  |
| `forceMount` | `true` | No | - | Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries. |
| `onEscapeKeyDown` | `(event: KeyboardEvent) => void` | No | - | Event handler called when the escape key is down. Can be prevented. |
| `onPointerDownOutside` | `(event: PointerDownOutsideEvent) => void` | No | - | Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented. |
| `onFocusOutside` | `(event: FocusOutsideEvent) => void` | No | - | Event handler called when the focus moves outside of the `DismissableLayer`. Can be prevented. |
| `onInteractOutside` | `(event: FocusOutsideEvent \| PointerDownOutsideEvent) => void` | No | - | Event handler called when an interaction happens outside the `DismissableLayer`. Specifically, when a `pointerdown` event happens outside or focus moves outside of it. Can be prevented. |
| `onOpenAutoFocus` | `(event: Event) => void` | No | - | Event handler called when auto-focusing on open. Can be prevented. |
| `onCloseAutoFocus` | `(event: Event) => void` | No | - | Event handler called when auto-focusing on close. Can be prevented. |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | No | - |  |
| `sideOffset` | `number` | No | - |  |
| `align` | `"center" \| "start" \| "end"` | No | - |  |
| `alignOffset` | `number` | No | - |  |
| `arrowPadding` | `number` | No | - |  |
| `avoidCollisions` | `boolean` | No | - |  |
| `collisionBoundary` | `Element \| null \| (Element \| null)[]` | No | - |  |
| `collisionPadding` | `number \| Partial<Record<"top" \| "right" \| "bottom" \| "left", number>>` | No | - |  |
| `sticky` | `"partial" \| "always"` | No | - |  |
| `hideWhenDetached` | `boolean` | No | - |  |
| `updatePositionStrategy` | `"always" \| "optimized"` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `PopoverHeader`

Renders `<div>` with the class `ds-popover-header`. Optional. Title row across the top, divided from the content below. It bleeds through the panel padding to the edge.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `PopoverFooter`

Renders `<div>` with the class `ds-popover-footer`. Optional. Row of actions across the bottom, right-aligned and wrapping, like `DialogFooter` and `CardFooter`. Put the primary action last.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).
<!-- MARKDOWN-AUTO-DOCS:END -->

Notes:

- `PopoverContent` renders the portal for you and defaults `sideOffset` to `6`. `side`, `align` and the other Radix content props pass through.
- `className` and `ref` on `PopoverContent` reach the panel `<div>`, which carries `ds-panel` and `ds-popover-content`. It has `max-width: 24rem`, and is never taller than the space beside the trigger: longer content scrolls inside the panel.
- `hideArrow` only toggles the visual pointer. It doesn't change semantics.

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Popover.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Popover.types.generated.md -->
_`Popover` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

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
