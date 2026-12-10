# Heading

A page or section title.

`level` (1 to 6) picks the rendered `<h1>` to `<h6>` tag and its default size.

```ts
import { Heading } from "@servicenow/ui-react/Heading";
```

## When to use

- A page's own title. Render exactly one `level={1}` per page.
- Section and subsection titles under it, nested at `2`, `3`, and so on without
  skipping a level.

If the heading belongs to a card, use `CardTitle` from [Card](./Card.md). `CardTitle` always
renders `<h3>`.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Heading.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Heading.example.tsx -->
```tsx
import { Heading } from "@servicenow/ui-react/Heading";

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

## Props

<!-- PROPS-EXPLORER children="Page title" -->

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Heading.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Heading.props.generated.md -->
Also accepts every prop of `React.HTMLAttributes<HTMLHeadingElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `level` | `HeadingLevel` | No | `1` | Semantic level: sets the rendered tag and its default size. A page should have exactly one `level={1}`, naming the page itself; nest section and subsection titles under it at `2`, `3`, and so on without skipping a level. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Heading.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Heading.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `HeadingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | Semantic heading level. Sets the rendered tag (`h1`-`h6`). |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Level and size

`level` maps to the tag and to a `ds-heading--h<level>` class. Every heading also
gets `ds-heading`. `level` defaults to `1`. The component appends your `className`. Other props go onto the heading element. `HeadingProps` does not declare `ref`. TypeScript rejects it.

The default sizes are responsive and use weight 400.

| `level` | Tag | Below 768px | 768px to 1023px | 1024px and up |
| --- | --- | --- | --- | --- |
| `1` | `<h1>` | 1.875rem | 2.25rem | 3rem |
| `2` | `<h2>` | 1.5rem | 1.875rem | 2.25rem |
| `3` | `<h3>` | 1.25rem | 1.5rem | 1.875rem |
| `4` | `<h4>` | 1.125rem | 1.25rem | 1.5rem |
| `5` | `<h5>` | 1rem | 1.125rem | 1.25rem |
| `6` | `<h6>` | 0.875rem | 1rem | 1.125rem |

Choose `level` for document structure, then override the size with a class. The
library CSS is in the `ui` cascade layer, so a plain unlayered class wins:

```tsx
<Heading level={2} className="page-title">Settings</Heading>
```

```css
.page-title { font-size: 1.5rem; }
```

## Accessibility

- `level` sets the real tag. Screen readers build the page outline from tags.
  Pass the level that matches the section's place in the outline, not the size
  you want.
- If you need a smaller-looking heading, style it with `className`. Step down one
  level at a time (for example `1`, then `2`, then `3`).
- `Heading` does not check the outline for you. Nothing warns about a missing or
  duplicate `level={1}`.
