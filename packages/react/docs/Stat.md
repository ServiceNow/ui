# Stat

A count with a label, such as "12 available", for a summary row above a list or a map.

Renders a `<span>`.

## When to use

- To summarize a list or a map in a row of counts: available, booked, out of service.
- To show one figure next to a heading.

For a status or a category with no count, use [Badge](./Badge.md). A stat is never interactive. To filter a list by a count, use a [Button](./Button.md) or a [Toggle](./Toggle.md).

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Stat.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Stat.example.tsx -->
```tsx
import { Stat } from "@servicenow/ui-react/Stat";

export default function Example() {
	return (
		<div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
			<Stat tone="positive" value={12} label="available" />
			<Stat tone="accent" value={3} label="booked today" />
			<Stat value={1} label="out of service" />
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Stat.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Stat.props.generated.md -->
Also accepts every prop of `Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'>` (from `typescript`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | `React.ReactNode` | Yes | - | The count or figure, shown with emphasis before the label. |
| `label` | `React.ReactNode` | Yes | - | What the value counts, such as "available". |
| `tone` | `StatTone` | No | `"neutral"` | Semantic color. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Stat.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Stat.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `StatTone` | `'neutral' \| 'accent' \| 'positive' \| 'negative' \| 'caution'` | Semantic color of a stat. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Rendering and tones

`Stat` renders `<span class="ds-stat ds-stat--{tone}">`. `className` and rest props go on that span. `StatProps` does not declare `ref`, so TypeScript rejects it. Inside the span, `value` renders in `<span class="ds-stat__value">` and `label` in `<span class="ds-stat__label">`, with a space between them. The value is semibold and uses tabular figures, so counts in a row keep the same width.

`tone` uses the same colors as `Badge`:

| `tone` | Use |
| --- | --- |
| `neutral` (default) | A plain count with no judgment. |
| `accent` | A count to draw attention to, such as new or changed items. |
| `positive` | A healthy count, such as available items. |
| `caution` | A count that needs attention. |
| `negative` | A count of failures or blocked items. |

## Accessibility

- `Stat` sets no ARIA role. Screen readers read the value and the label as one phrase: "12 available".
- Color alone is not a status. The label must carry the meaning, and `tone` only reinforces it.
- If a count changes because of something the user did elsewhere, put the stats inside a live region, such as an element with `role="status"`.
