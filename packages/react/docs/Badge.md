# Badge

A small inline label for status, counts, or categories.

```ts
import { Badge } from "@servicenow/nui-react/Badge";
```

## When to use

- To show a record's status or priority next to its title.
- To tag an item with a short, stable category.
- To draw attention to something new or changed.

Reach for [Button](./Button.md) instead if the thing is clickable — a badge is
never interactive.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Badge.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Badge.example.tsx -->
```tsx
import { Badge } from "@servicenow/nui-react/Badge";

export default function Example() {
	return (
		<div style={{ display: "flex", gap: 8, alignItems: "center" }}>
			<Badge>Draft</Badge>
			<Badge tone="accent">New</Badge>
			<Badge tone="positive" dot>
				Resolved
			</Badge>
			<Badge tone="caution" dot>
				Awaiting info
			</Badge>
			<Badge tone="negative" dot>
				Breached
			</Badge>
			<Badge tone="outline">P4</Badge>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Badge.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Badge.props.generated.md -->
Also accepts every prop of `React.HTMLAttributes<HTMLSpanElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `tone` | `BadgeTone` | No | `"neutral"` | Semantic color. |
| `size` | `BadgeSize` | No | `"sm"` | Height/text scale. |
| `dot` | `boolean` | No | `false` | Show a leading status dot before the label. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Badge.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Badge.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `BadgeTone` | `'neutral' \| 'accent' \| 'positive' \| 'negative' \| 'caution' \| 'outline'` | Semantic color of a badge. `outline` is the low-emphasis, borderless-fill variant. |
| `BadgeSize` | `'xs' \| 'sm' \| 'md' \| 'lg'` | Badge height scale: xs 16, sm 20, md 24, lg 28px. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Accessibility

The badge renders a plain `<span>` with no ARIA role, so its text is read
inline with the surrounding content. Two consequences worth planning for:

- `dot` draws a decorative dot that is hidden from assistive technology, so the
  label must carry the meaning on its own. `<Badge tone="negative" dot>Breached</Badge>`
  reads as "Breached"; a badge with only a dot and no text reads as nothing.
- Colour alone is not a status. `tone` is a visual cue layered on top of the
  label, never a replacement for it.

If a badge's value changes in response to something the user did elsewhere on
the page, put it inside a live region so the change is announced:

```tsx
<span aria-live="polite">
	<Badge tone="accent">{unread} unread</Badge>
</span>
```
