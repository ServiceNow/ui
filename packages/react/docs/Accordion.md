# Accordion

Stacked sections that expand and collapse.

```ts
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@servicenow/react-components/Accordion";
```

## When to use

- To split a long form or record view into sections the user opens as needed.
- To hide secondary detail (related records, history) behind a heading.

Use [Tabs](./Tabs.md) instead when the sections are alternatives and only one
should ever be visible; use an accordion when several can be open at once, or
when the content stacks naturally.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Accordion.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Accordion.example.tsx -->
```tsx
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@servicenow/react-components/Accordion";

export default function Example() {
	return (
		<Accordion type="single" collapsible defaultValue="details">
			<AccordionItem value="details">
				<AccordionTrigger>Details</AccordionTrigger>
				<AccordionContent>
					<p>Opened by Abel Tuter on 3 March, assigned to Network.</p>
				</AccordionContent>
			</AccordionItem>

			<AccordionItem value="notes">
				<AccordionTrigger>Work notes</AccordionTrigger>
				<AccordionContent>
					<p>Escalated after the second callback.</p>
				</AccordionContent>
			</AccordionItem>

			<AccordionItem value="related" disabled>
				<AccordionTrigger>Related records (Disabled)</AccordionTrigger>
				<AccordionContent>
					<p>Nothing related.</p>
				</AccordionContent>
			</AccordionItem>
		</Accordion>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Accordion.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Accordion.props.generated.md -->
### `Accordion`

Accepts every prop of `AccordionSingleProps` and `AccordionMultipleProps` (from `@radix-ui/react-accordion`).

### `AccordionItem`

Accepts every prop of `AccordionItemProps` (from `@radix-ui/react-accordion`).

### `AccordionTrigger`

Accepts every prop of `AccordionTriggerProps` (from `@radix-ui/react-accordion`).

### `AccordionContent`

Accepts every prop of `AccordionContentProps` (from `@radix-ui/react-accordion`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Accordion.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Accordion.types.generated.md -->
_`Accordion` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Single vs. multiple

`type` decides both the behaviour and the shape of `value`:

```tsx
{/* One open at a time. `collapsible` also allows all-closed. */}
<Accordion type="single" collapsible defaultValue="details">

{/* Any number open. `value` is an array. */}
<Accordion type="multiple" defaultValue={["details", "notes"]}>
```

`value` / `onValueChange` make it controlled; `defaultValue` leaves it
uncontrolled. Every `AccordionItem` needs a `value` — that's the id the
accordion tracks.

## Structure

`AccordionTrigger` renders its own `<h3>` header wrapper and appends the chevron,
so pass just the heading text as `children`. `AccordionContent` adds an inner
padding element around whatever you give it.

```tsx
<AccordionItem value="notes">
	<AccordionTrigger>Work notes</AccordionTrigger>
	<AccordionContent>…</AccordionContent>
</AccordionItem>
```

## Accessibility

Radix wires the trigger/panel relationship (`aria-expanded`, `aria-controls`,
`role="region"`) and arrow-key movement between triggers, so this comes for free.
Two things stay yours:

- Keep trigger text meaningful on its own — "Work notes", not "More".
- Content in a collapsed panel is hidden from assistive technology and from
  in-page find. Don't collapse something the user must not miss, and don't rely
  on Ctrl-F reaching it.
