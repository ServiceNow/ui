# Tooltip

A label that appears on hover or focus.

Wraps Radix `Tooltip`. The content renders in a portal with a visually hidden `role="tooltip"` copy of the text. While the tooltip is open, the trigger gets `aria-describedby`.

```ts
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@servicenow/ui-react/Tooltip";
```

## When to use

- To name an icon-only button.
- To expand a truncated value, or explain a term.

A tooltip is supplementary. Touch pointer events don't open it (focus still does). Put nothing essential in one. Use a [Popover](./Popover.md) for content the user needs to act on, and a [HoverCard](./HoverCard.md) for a read-only preview.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Tooltip.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Tooltip.example.tsx -->
```tsx
import { Button } from "@servicenow/ui-react/Button";
import { InfoCircledIcon } from "@servicenow/ui-react/icons";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@servicenow/ui-react/Tooltip";

export default function Example() {
	return (
		// One provider per app (or per region) sets the shared open/close timing.
		<TooltipProvider delayDuration={300}>
			<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
				<Tooltip>
					<TooltipTrigger asChild>
						<Button variant="bare" iconOnly aria-label="About priority">
							<InfoCircledIcon />
						</Button>
					</TooltipTrigger>
					<TooltipContent>Priority is impact × urgency.</TooltipContent>
				</Tooltip>

				<Tooltip>
					<TooltipTrigger asChild>
						<Button variant="secondary">Reassign</Button>
					</TooltipTrigger>
					<TooltipContent side="bottom" arrow={false}>
						Moves the incident to another group.
					</TooltipContent>
				</Tooltip>
			</div>
		</TooltipProvider>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Tooltip.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Tooltip.props.generated.md -->
### `TooltipProvider`

Accepts every prop of `TooltipProviderProps` (from `@radix-ui/react-tooltip`).

### `Tooltip`

Accepts every prop of `TooltipProps` (from `@radix-ui/react-tooltip`).

### `TooltipTrigger`

Accepts every prop of `TooltipTriggerProps` (from `@radix-ui/react-tooltip`).

### `TooltipContent`

Also accepts every prop of the Radix `Tooltip.Content` primitive (from `@radix-ui/react-tooltip`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `arrow` | `boolean` | No | `true` | Draw the arrow pointing back at the trigger. |
<!-- MARKDOWN-AUTO-DOCS:END -->

Notes:

- `TooltipContent` renders the portal for you and defaults `sideOffset` to `6`.
- `className` and `ref` on `TooltipContent` reach the bubble `<div>`, which carries `ds-panel` and `ds-tooltip-content`.
- `arrow` (default `true`) draws a `ds-tooltip-arrow`. The other floating parts use `ds-popper-arrow`.

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Tooltip.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Tooltip.types.generated.md -->
_`Tooltip` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Parts

| Part | What it does |
| --- | --- |
| `TooltipProvider` | Shares timing across the tooltips inside it. Required ancestor of `Tooltip`. |
| `Tooltip` | Root. One per trigger and content pair. Takes `open`, `defaultOpen`, `onOpenChange` and its own `delayDuration`. |
| `TooltipTrigger` | The hover and focus target. Use `asChild`. |
| `TooltipContent` | The bubble. Adds the portal and an arrow. |

## Provider and timing

`Tooltip` throws an error ("`Tooltip` must be used within `TooltipProvider`") when no `TooltipProvider` is above it. Mount one near the app root, or per region:

```tsx
<TooltipProvider delayDuration={300} skipDelayDuration={300}>
	<App />
</TooltipProvider>
```

| Prop | Default | Effect |
| --- | --- | --- |
| `delayDuration` | `700` ms | Hover time before a tooltip opens. A `Tooltip` can override it. |
| `skipDelayDuration` | `300` ms | After one tooltip closes, a tooltip opened within this time skips the delay. A row of icon buttons then feels like one control. |
| `disableHoverableContent` | `false` | When `true`, the tooltip closes as soon as the pointer leaves the trigger. |

[FieldWrapper](./FieldWrapper.md) renders its own provider for a field's hint, so a schema-driven form needs no provider of its own.

## Accessibility

- Hovering or focusing the trigger opens the tooltip. Escape, blur and a click on the trigger close it. Touch pointers don't open it.
- A tooltip supplements the accessible name. It doesn't replace it. An icon-only button still needs `aria-label`.
- The trigger must be focusable, or keyboard users never see the tooltip. With `asChild`, use a button or link, not a `<span>`.
- A `disabled` button is not focusable, so a tooltip on it can't open on focus. Put the tooltip on a focusable wrapper such as `<span tabIndex={0}>`, or keep the button enabled and explain on click.
- By default, the tooltip stays open while the pointer is over the bubble, so users can move onto it. Keep the text to a phrase anyway. Set `disableHoverableContent` on the provider to close it on pointer-out.
