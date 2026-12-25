# Legend

Color swatches with labels that explain what the colors on a map, floor plan, or chart mean.

Renders a `<ul class="ds-legend">` with one `<li class="ds-legend__item">` for each item.

## When to use

- Next to a floor plan or a map that colors each desk, room, or asset by status.
- Next to a chart whose series or segments have colors.

If the color marks the status of one record, use a [Badge](./Badge.md) next to the record.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Legend.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Legend.example.tsx -->
```tsx
import { Legend, LegendItem } from "@servicenow/ui-react/Legend";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 24, maxWidth: 480 }}>
			<Legend aria-label="Desk status">
				<LegendItem color="var(--ds-color-positive-7)">Available</LegendItem>
				<LegendItem color="var(--ds-color-negative-7)">Booked</LegendItem>
				<LegendItem color="var(--ds-color-accent-5)">Mine</LegendItem>
				<LegendItem color="var(--ds-color-neutral-5)">
					Out of service
				</LegendItem>
			</Legend>

			<Legend orientation="vertical" aria-label="Incidents by priority">
				<LegendItem color="var(--ds-color-negative-7)">1 - Critical</LegendItem>
				<LegendItem color="var(--ds-color-caution-7)">2 - High</LegendItem>
				<LegendItem color="var(--ds-color-accent-5)">3 - Moderate</LegendItem>
				<LegendItem color="var(--ds-color-neutral-5)">4 - Low</LegendItem>
			</Legend>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Anatomy

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Legend.anatomy.generated.md) -->
<!-- The below content is automatically added from ./generated/Legend.anatomy.generated.md -->
![Legend anatomy: Legend, LegendItem](./anatomy/Legend.svg)

```text
<Legend>
  <LegendItem />
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- PROPS-EXPLORER attrs="orientation:horizontal|vertical" width="24rem" height="6rem" -->

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Legend.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Legend.props.generated.md -->
### `Legend`

Renders `<ul>` with the class `ds-legend`. The list. A wrapping flex row, or a column with `orientation="vertical"`. Give it an `aria-label` that names what the colors mean.

Also accepts every prop of `React.HTMLAttributes<HTMLUListElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `orientation` | `LegendOrientation` | No | `"horizontal"` | Lay the items out in a wrapping row or a single column. |

### `LegendItem`

Renders `<li>` with the class `ds-legend__item`. One swatch and its label. It renders the swatch, hidden from assistive technology, in `color`, then `children` as the label.

Also accepts every prop of `React.LiHTMLAttributes<HTMLLIElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | `string` | Yes | - | Any CSS color for the swatch, such as `var(--ds-color-positive-7)`. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Legend.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Legend.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `LegendOrientation` | `'horizontal' \| 'vertical'` | Direction the legend lays out its items. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Colors

`color` accepts any CSS color. Use a token, such as `var(--ds-color-positive-7)`,
so the swatch follows the theme. Use the same value that colors the map or chart, so
the two can't drift apart.

Each swatch has a 1 px `--ds-border-default` border. The border has at least 3:1
contrast with the surface in the light and dark themes, so a light color stays
visible on the page background. In forced-colors mode, the swatch keeps its color.

## Accessibility

- The legend is a list, so a screen reader announces the number of items.
- Give `Legend` an `aria-label` that names what the colors mean, such as
  `aria-label="Desk status"`.
- The swatch has `aria-hidden`. The label is the only text a screen reader reads.
- Color alone does not identify a status for users who can't tell the colors apart.
  Also mark each item on the map or chart with a pattern, an icon, or text.
