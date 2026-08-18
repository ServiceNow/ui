# Tooltip

A short label that appears on hover or focus.

```ts
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@servicenow/react-components/Tooltip";
```

## When to use

- To name an icon-only button.
- To expand a truncated value, or explain a term.

A tooltip is supplementary. It doesn't appear on touch, it's easy to miss, and it
can't be interacted with — so nothing essential belongs in one. Use a
[Popover](./Popover.md) for content the user needs to act on, and a
[HoverCard](./HoverCard.md) for a richer read-only preview.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Tooltip.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Tooltip.example.tsx -->
```tsx
import { InfoCircledIcon } from "@radix-ui/react-icons";
import { Button } from "@servicenow/react-components/Button";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@servicenow/react-components/Tooltip";

export default function Example() {
	return (
		// One provider per app (or per region) sets the shared open/close timing.
		<TooltipProvider delayDuration={300}>
			<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
				<Tooltip>
					<TooltipTrigger asChild>
						<Button variant="ghost" iconOnly aria-label="About priority">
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

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Tooltip.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Tooltip.types.generated.md -->
_`Tooltip` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Parts

| Part | What it does |
| --- | --- |
| `TooltipProvider` | Shares timing across the tooltips inside it. Required. |
| `Tooltip` | Root. One per trigger/content pair. |
| `TooltipTrigger` | The hover/focus target. Use `asChild`. |
| `TooltipContent` | The bubble, portaled to `<body>`. Defaults `sideOffset` to `6` and draws an arrow. |

## The provider is not optional

`Tooltip` throws without a `TooltipProvider` above it. Mount one near the root of
the app (or per region) and set the timing there — that shared timing is what makes
a row of icon buttons feel like one control instead of several:

```tsx
<TooltipProvider delayDuration={300} skipDelayDuration={300}>
	<App />
</TooltipProvider>
```

[FieldWrapper](./FieldWrapper.md) renders its own provider for a field's hint, so a
schema-driven form needs no provider of its own.

## Accessibility

- A tooltip supplements the accessible name; it doesn't replace it. An icon-only
  button still needs `aria-label` — the tooltip doesn't reach a touch user or a
  keyboard user who never focuses it.
- Don't put a tooltip on a `disabled` button. It won't fire (a disabled button
  receives no pointer or focus events). Wrap it in an enabled element, or keep the
  button enabled and explain on click.
- The trigger must be focusable. `asChild` onto a `<span>` gives you a tooltip
  keyboard users can never see.
- Keep it to a phrase. Long text in a bubble that disappears on pointer-out is
  unreadable — and unselectable, since the tooltip closes when you try.
