# Badge

An inline label for status, counts, or categories.

Renders a `<span>`.

## When to use

- To show a record's status or priority next to its title.
- To tag an item with a short, stable category.
- To draw attention to something new or changed.

If the label is clickable, use [Button](./Button.md). A badge is never interactive.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Badge.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Badge.example.tsx -->
```tsx
import { Badge } from "@servicenow/ui-react/Badge";

export default function Example() {
	return (
		<div
			style={{
				display: "flex",
				flexWrap: "wrap",
				gap: 8,
				alignItems: "center",
			}}
		>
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

<!-- PROPS-EXPLORER children="New" -->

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
| `BadgeTone` | `'neutral' \| 'accent' \| 'positive' \| 'negative' \| 'caution' \| 'outline'` | Semantic color of a badge. `outline` is the low-emphasis variant: a transparent background with a `currentColor` border. |
| `BadgeSize` | `'xs' \| 'sm' \| 'md' \| 'lg'` | Badge height scale: xs 16, sm 20, md 24, lg 28px. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Rendering and sizes

`Badge` renders `<span class="ds-badge ds-badge--{tone} ds-badge--{size}">`. `className` and rest props go on that span. `BadgeProps` does not declare `ref`; TypeScript rejects it. To measure a badge, wrap it in an element you own.

With `dot`, a `<span class="ds-badge__dot" aria-hidden>` (a 6px circle in `currentColor`) comes before the children.

| `tone` | Use |
| --- | --- |
| `neutral` (default) | Plain status or category with no judgment. |
| `accent` | New, changed, or highlighted items. |
| `positive` | Success, resolved, healthy. |
| `caution` | Needs attention, waiting, at risk. |
| `negative` | Failure, breach, blocked. |
| `outline` | Low-emphasis tags and priorities. It keeps the same height as filled tones. |

`size` sets the height: `xs` 16px, `sm` 20px (default), `md` 24px, `lg` 28px.

## Accessibility

`Badge` sets no ARIA role. Its text sits inline with the surrounding content.

- `aria-label` is rendered as visually hidden text (`.ds-badge__sr-label`) that replaces the visible text for screen readers: `<Badge aria-label="3 unread">3</Badge>` reads "3 unread". With `/unstyled`, style `.ds-badge__sr-label` as visually hidden yourself.
- `dot` sets `aria-hidden`. The label must carry the meaning: `<Badge tone="negative" dot>Breached</Badge>` exposes the text "Breached". A badge with only a dot exposes no text.
- Color alone is not a status. `tone` reinforces the label and never replaces it.
- If a badge value changes because of something the user did elsewhere, put the badge inside a live region (an element with `role="status"`, for example).

```tsx
<span aria-live="polite">
	<Badge tone="accent">{unread} unread</Badge>
</span>
```
