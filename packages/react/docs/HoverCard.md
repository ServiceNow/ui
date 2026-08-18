# HoverCard

A preview card that appears on hover over a link.

```ts
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@servicenow/react-components/HoverCard";
```

## When to use

- To preview a referenced record without navigating — a user, a CI, a KB article.

Everything in a hover card must be optional. It doesn't open on touch and needs a
deliberate hover on the desktop, so treat it as a bonus for people who happen to
hover. Anything required belongs on the page.

Use a [Tooltip](./Tooltip.md) for a short line of text, and a
[Popover](./Popover.md) when the content is interactive — hover cards close as
the pointer leaves, which makes them hostile to buttons and inputs.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/HoverCard.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/HoverCard.example.tsx -->
```tsx
import { Avatar } from "@servicenow/react-components/Avatar";
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@servicenow/react-components/HoverCard";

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
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/HoverCard.props.generated.md) -->
<!-- The below content is automatically added from ./generated/HoverCard.props.generated.md -->
### `HoverCard`

Accepts every prop of `HoverCardProps` (from `@radix-ui/react-hover-card`).

### `HoverCardTrigger`

Accepts every prop of `HoverCardTriggerProps` (from `@radix-ui/react-hover-card`).

### `HoverCardContent`

Also accepts every prop of the Radix `HoverCard.Content` primitive (from `@radix-ui/react-hover-card`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `arrow` | `boolean` | No | `true` | Draw the arrow pointing back at the trigger. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/HoverCard.types.generated.md) -->
<!-- The below content is automatically added from ./generated/HoverCard.types.generated.md -->
_`HoverCard` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Parts

| Part | What it does |
| --- | --- |
| `HoverCard` | Root. Accepts `openDelay` / `closeDelay`. |
| `HoverCardTrigger` | The hover target. Use `asChild` on a link. |
| `HoverCardContent` | The card, portaled to `<body>`. Defaults `sideOffset` to `6` and draws an arrow. |

## Timing

`openDelay` (default `700`) and `closeDelay` (default `300`) live on the root. For
a record preview, a shorter open delay feels more responsive without firing on
every pass of the pointer:

```tsx
<HoverCard openDelay={200} closeDelay={150}>
```

## Fetching on open

Trigger the fetch from `onOpenChange` so nothing loads until the card is actually
wanted:

```tsx
<HoverCard onOpenChange={(open) => open && loadUser(sysId)}>
```

## Accessibility

- The trigger must be a link or button. Radix only opens on focus for focusable
  elements, so a `<span>` trigger locks keyboard users out entirely.
- Content is announced when the card opens on focus, but hover-only users of
  assistive technology won't see it. Keep it to a summary of information available
  by following the link.
- Don't put focusable elements inside. Focus can't reach them reliably before the
  card closes.
