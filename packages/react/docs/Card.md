# Card

A bordered container with optional header, body, and footer parts. Each part is a plain function component that renders one element with a `ds-card*` class.

## When to use

- To group one record's summary so it reads as a unit.
- To lay out a dashboard or a grid of comparable items.

Don't nest cards: a card inside a card flattens the hierarchy. To divide
content within one card, use a [Separator](./Separator.md) or an
[Accordion](./Accordion.md).

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Card.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Card.example.tsx -->
```tsx
import { Badge } from "@servicenow/ui-react/Badge";
import { Button } from "@servicenow/ui-react/Button";
import {
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardSubtitle,
	CardTitle,
} from "@servicenow/ui-react/Card";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 640 }}>
			<Card>
				{/* The header is a row: wrap title and subtitle to put a badge at the end. */}
				<CardHeader>
					<div>
						<CardTitle>INC0010023</CardTitle>
						<CardSubtitle>Opened 3 March by Abel Tuter</CardSubtitle>
					</div>
					<Badge tone="negative" dot>
						P1
					</Badge>
				</CardHeader>
				<CardBody>
					<p>VPN drops every few minutes from the Munich office.</p>
				</CardBody>
				<CardFooter>
					<Badge tone="caution" dot>
						In progress
					</Badge>
					<Button size="sm" variant="secondary">
						Open
					</Button>
				</CardFooter>
			</Card>

			{/* `raised` floats the card above a busy background. */}
			<Card raised>
				<CardBody>
					<p>A card needs no header or footer. The body alone is fine.</p>
				</CardBody>
			</Card>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Anatomy

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Card.anatomy.generated.md) -->
<!-- The below content is automatically added from ./generated/Card.anatomy.generated.md -->
![Card anatomy: Card, CardHeader, CardTitle, CardSubtitle, CardBody, CardFooter](./anatomy/Card.svg)

```text
<Card>
  <CardHeader>          optional
    <CardTitle />       optional
    <CardSubtitle />    optional
  <CardBody />          optional
  <CardFooter />        optional
```
<!-- MARKDOWN-AUTO-DOCS:END -->

Every part is optional. Each merges your `className` after its own class and spreads the remaining props onto its element. No part declares `ref`, so TypeScript rejects it. To measure a part, wrap it in an element you own.

`raised` swaps the default 1 px shadow for a larger one (`--ds-shadow-md`). The
border stays. `interactive` adds a pointer cursor, a hover shadow, and a
`:focus-visible` ring.

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Card.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Card.props.generated.md -->
### `Card`

Renders `<div>` with the class `ds-card`. The container. A flex column with `overflow: hidden`. `raised` adds `ds-card--raised` for a larger shadow. `interactive` adds `ds-card--interactive` for a pointer, a hover shadow, and a focus ring. It is styling only.

Also accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `raised` | `boolean` | No | `false` | Lift the card with a larger drop shadow. The border stays. Use it to float the card above a busy background, not to rank cards against each other. |
| `interactive` | `boolean` | No | `false` | Style the card as clickable: pointer, hover lift and focus ring. This is styling only. Pass `onClick` plus, for a non-link card, `role="button"`, `tabIndex={0}` and an Enter/Space handler. |

### `CardHeader`

Renders `<div>` with the class `ds-card__header`. Optional. Flex row for the title and subtitle.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `CardTitle`

Renders `<h3>` with the class `ds-card__title`. Optional. Always an `<h3>`. If that breaks the page's heading order, put your own `Heading` inside `CardHeader` instead.

Accepts every prop of `React.HTMLAttributes<HTMLHeadingElement>` (from `@types/react`).

### `CardSubtitle`

Renders `<p>` with the class `ds-card__subtitle`. Optional. Secondary line. In `CardHeader` it sits to the right of the title, at the end of the row.

Accepts every prop of `React.HTMLAttributes<HTMLParagraphElement>` (from `@types/react`).

### `CardBody`

Renders `<div>` with the class `ds-card__body`. Optional. Main content.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `CardFooter`

Renders `<div>` with the class `ds-card__footer`. Optional. Flex row, aligned to the end and wrapping. Holds metadata and actions.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Card.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Card.types.generated.md -->
_`Card` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Making a card clickable

`interactive` is styling only. It adds no role, tab stop, or key handler. For a
non-link card, supply `onClick`, `role="button"`, `tabIndex={0}`, and an
Enter/Space handler. Without them, keyboard users cannot reach or activate the card.

```tsx
<Card
	interactive
	role="button"
	tabIndex={0}
	onClick={open}
	onKeyDown={(event) => {
		if (event.key === "Enter" || event.key === " ") {
			event.preventDefault();
			open();
		}
	}}
>
	…
</Card>
```

For a card that navigates, put a real link on the title instead. Skip
`interactive` and make the link the only tab stop:

```tsx
<Card>
	<CardHeader>
		<CardTitle>
			<a href={`/incident.do?sys_id=${record.sysId}`}>{record.number}</a>
		</CardTitle>
	</CardHeader>
	<CardBody>…</CardBody>
</Card>
```

A clickable card that also holds buttons or links needs `event.stopPropagation()`
in those controls' handlers, or their clicks also trigger the card's `onClick`.

## Accessibility

- `CardTitle` always renders `<h3>`. If that breaks the page's heading order,
  put your own correctly levelled [Heading](./Heading.md) inside `CardHeader`
  instead.
- A card is a `<div>` with no landmark or grouping semantics. For a set of
  cards, wrap them in a `<ul>`/`<li>` (or add `role="list"`) so the set has list
  semantics.
