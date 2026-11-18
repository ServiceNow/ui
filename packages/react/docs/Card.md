# Card

A bordered container with optional header, body, and footer slots.

```ts
import {
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardSubtitle,
	CardTitle,
} from "@servicenow/ui-react/Card";
```

## When to use

- To group one record's summary so it reads as a unit.
- To lay out a dashboard or a grid of comparable items.

Don't nest cards. A card inside a card reads as noise rather than hierarchy —
use a [Separator](./Separator.md) or an [Accordion](./Accordion.md) to divide
content within one card.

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
				<CardHeader>
					<CardTitle>INC0010023</CardTitle>
					<CardSubtitle>Opened 3 March by Abel Tuter</CardSubtitle>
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
					<p>A card needs no header or footer — the body alone is fine.</p>
				</CardBody>
			</Card>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Card.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Card.props.generated.md -->
### `Card`

Also accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `raised` | `boolean` | No | `false` | Lift the card with a drop shadow instead of a flat border — use to float it above a busy background, not to rank cards against each other. |
| `interactive` | `boolean` | No | `false` | Style the card as clickable: pointer, hover lift and focus ring. Styling only — pass `onClick` plus, for a non-link card, `role="button"`, `tabIndex={0}` and an Enter/Space handler. |

### `CardHeader`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `CardTitle`

Accepts every prop of `React.HTMLAttributes<HTMLHeadingElement>` (from `@types/react`).

### `CardSubtitle`

Accepts every prop of `React.HTMLAttributes<HTMLParagraphElement>` (from `@types/react`).

### `CardBody`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `CardFooter`

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Card.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Card.types.generated.md -->
_`Card` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Parts

Every part is optional and every part is a plain element with a class, so you can
use as much or as little of the set as the content needs.

| Part | Element | Notes |
| --- | --- | --- |
| `Card` | `<div>` | The bordered container. `raised` swaps the flat border for a drop shadow; `interactive` styles it as clickable. |
| `CardHeader` | `<div>` | Holds the title and subtitle. |
| `CardTitle` | `<h3>` | Fixed level — see below. |
| `CardSubtitle` | `<p>` | Secondary line under the title. |
| `CardBody` | `<div>` | The main content. |
| `CardFooter` | `<div>` | Metadata and actions. |

## Making a card clickable

`interactive` styles the whole card as clickable — pointer, hover lift, and focus
ring — but it's styling only. Supply the behaviour yourself: `onClick` plus, for a
non-link card, `role="button"`, `tabIndex={0}`, and an Enter/Space handler, or the
card stays unreachable by keyboard:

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

Alternatively, put the affordance on a real control inside — usually a link on the
title:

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

## Accessibility

- `CardTitle` always renders `<h3>`. If that breaks the page's heading order,
  don't use `CardTitle` — put your own correctly-levelled heading inside
  `CardHeader`, which is a plain `<div>`.
- A card is a `<div>`, so it contributes no landmark or grouping semantics. For a
  set of cards, wrap them in a `<ul>`/`<li>` (or add `role="list"`) so assistive
  technology announces how many there are.
