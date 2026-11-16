# Heading

A page or section title, rendered as the correct `<h1>`-`<h6>` tag for its
place in the document outline.

```ts
import { Heading } from "@servicenow/nui-react/Heading";
```

## When to use

- For a page's own title — every page should render exactly one `level={1}`.
- For section and subsection titles under it, nested at `2`, `3`, and so on
  without skipping a level, so screen-reader users can navigate the outline.

Reach for [CardTitle](./Card.md) instead when the heading belongs to a card,
not the page — it's fixed at `<h3>` because a card is always a subsection of
whatever it sits in.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Heading.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Heading.example.tsx -->
```tsx
import { Heading } from "@servicenow/nui-react/Heading";

export default function Example() {
	return (
		<div>
			<Heading level={1}>Client Portfolio</Heading>
			<Heading level={2}>Active clients</Heading>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Size

Each level has a default size. Pick `level` for structure, then restyle the size
with a class:

```tsx
<Heading level={1} className="page-title">Settings</Heading>
```

```css
.page-title { font-size: var(--ds-font-size-xl); }
```

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Heading.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Heading.props.generated.md -->
Also accepts every prop of `React.HTMLAttributes<HTMLHeadingElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `level` | `HeadingLevel` | No | `1` | Semantic level — sets the rendered tag and its default size. A page should have exactly one `level={1}`, naming the page itself; nest section and subsection titles under it at `2`, `3`, and so on without skipping a level. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Heading.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Heading.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `HeadingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | Semantic heading level. Sets the rendered tag (`h1`-`h6`). |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Accessibility

- `level` drives the actual tag, not just a visual size — screen readers use
  heading levels to build the page's navigable outline, so the level you pass
  must match the section's real place in that outline, not the size you want.
- Don't skip levels to get a smaller-looking heading (e.g. jumping from `1` to
  `3`); style it with `className` instead and keep the level accurate.
