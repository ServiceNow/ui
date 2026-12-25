# HoverCard (/ui/pr-preview/pr-168/docs/react/components/hover-card)

Wraps Radix `HoverCard`. The trigger renders `<a>` and the card renders in a portal.

```ts
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@servicenow/ui-react/HoverCard";
```

## When to use [#when-to-use]

- To preview a referenced record without navigating: a user, a CI, a KB article.

Everything in a hover card must be optional. Touch pointer events don't open it. A mouse needs a deliberate hover. Put anything required on the page.

Use a [Tooltip](/ui/pr-preview/pr-168/docs/react/components/tooltip) for a line of text. When the content is interactive, use a [Popover](/ui/pr-preview/pr-168/docs/react/components/popover). A hover card closes when the pointer leaves, so buttons and inputs in it are hard to click.

## Basic usage [#basic-usage]

<ComponentPreview playground="HoverCard">
```tsx
import { Avatar } from "@servicenow/ui-react/Avatar";
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@servicenow/ui-react/HoverCard";

export default function Example() {
	return (
		<p>
			Assigned to{" "}
			<HoverCard openDelay={200}>
				<HoverCardTrigger asChild>
					<a href="/sys_user.do?sys_id=8f2c">Abel Tuter</a>
				</HoverCardTrigger>

				<HoverCardContent side="top">
					<div style={{ display: "flex", gap: 12, maxWidth: 260 }}>
						<Avatar fallback="AT" />
						<div>
							<strong>Abel Tuter</strong>
							<div>Network — Munich</div>
							<div>abel.tuter@example.com</div>
						</div>
					</div>
				</HoverCardContent>
			</HoverCard>
			.
		</p>
	);
}
```
</ComponentPreview>

## Props [#props]

### `HoverCard` [#hovercard]

Accepts every prop of `HoverCardProps` (from `@radix-ui/react-hover-card`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | No | - |  |
| `open` | `boolean` | No | - |  |
| `defaultOpen` | `boolean` | No | - |  |
| `onOpenChange` | `(open: boolean) => void` | No | - |  |
| `openDelay` | `number` | No | - |  |
| `closeDelay` | `number` | No | - |  |

### `HoverCardTrigger` [#hovercardtrigger]

Accepts every prop of `HoverCardTriggerProps` (from `@radix-ui/react-hover-card`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `HoverCardContent` [#hovercardcontent]

Also accepts every prop of the Radix `HoverCard.Content` primitive (from `@radix-ui/react-hover-card`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `hideArrow` | `boolean` | No | - | Hide the arrow pointing back at the trigger. |
| `asChild` | `boolean` | No | - |  |
| `forceMount` | `true` | No | - | Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries. |
| `onEscapeKeyDown` | `(event: KeyboardEvent) => void` | No | - | Event handler called when the escape key is down. Can be prevented. |
| `onPointerDownOutside` | `(event: PointerDownOutsideEvent) => void` | No | - | Event handler called when the a `pointerdown` event happens outside of the `HoverCard`. Can be prevented. |
| `onFocusOutside` | `(event: FocusOutsideEvent) => void` | No | - | Event handler called when the focus moves outside of the `HoverCard`. Can be prevented. |
| `onInteractOutside` | `(event: FocusOutsideEvent \| PointerDownOutsideEvent) => void` | No | - | Event handler called when an interaction happens outside the `HoverCard`. Specifically, when a `pointerdown` event happens outside or focus moves outside of it. Can be prevented. |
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

Notes:

- `HoverCard` and `HoverCardTrigger` are the Radix parts unchanged. `HoverCardContent` adds the portal, the arrow, and a default `sideOffset` of `6`.
- `className` and `ref` on `HoverCardContent` reach the card `<div>`, which carries `ds-panel` and `ds-hovercard-content`.

## Types [#types]

_`HoverCard` exports no additional types._

## Parts [#parts]

| Part | What it does |
| --- | --- |
| `HoverCard` | Root. Takes `open`, `defaultOpen`, `onOpenChange`, `openDelay` (default `700` ms) and `closeDelay` (default `300` ms). |
| `HoverCardTrigger` | The hover and focus target. Renders `<a>` by default. Use `asChild` to supply your own link. |
| `HoverCardContent` | The card. Adds the portal and an arrow (drop it with `hideArrow`). |

## Timing [#timing]

`openDelay` (default `700` ms) and `closeDelay` (default `300` ms) are props of `HoverCard`, not of the trigger or content. For a record preview, lower `openDelay` to show the card sooner:

```tsx
<HoverCard openDelay={200} closeDelay={150}>
	{/* … */}
</HoverCard>
```

The card stays open while the pointer moves from the trigger onto the card, as long as it arrives within `closeDelay`.

## Controlled and uncontrolled [#controlled-and-uncontrolled]

Without `open`, hover and focus drive the state. With `open`, you own the state. `onOpenChange` reports each open or close request. To fetch data only when the card opens, use `onOpenChange`:

```tsx
<HoverCard onOpenChange={(open) => open && loadUser(sysId)}>
	{/* … */}
</HoverCard>
```

## Accessibility [#accessibility]

- The trigger must be focusable for keyboard users. `<a>` is focusable only with an `href`. With `asChild`, use a link or button, not a `<span>`.
- Focusing the trigger opens the card after `openDelay`. Blurring it closes the card after `closeDelay`. Escape and a pointer-down outside the card also close it.
- The card has no role and no focus trap. Radix sets `tabindex="-1"` on every tabbable element inside the card, so keyboard users can't tab into it.
- Don't put interactive controls in the card. Keep it to a summary of what the link leads to.
- `HoverCardTrigger` calls `preventDefault` on `touchstart`. Pointer events from touch don't open the card.