# ScrollArea

A scrollable region with consistently styled scrollbars.

```ts
import { ScrollArea } from "@servicenow/ui-react/ScrollArea";
```

## When to use

- For a bounded region that scrolls independently of the page — a long option
  list, a work-notes stream, a dialog body.

Don't wrap the page in one. Browser scrolling comes with behaviour you'd be
throwing away: scroll anchoring, find-in-page scrolling, and the OS's own
scrollbar preferences.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/ScrollArea.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/ScrollArea.example.tsx -->
```tsx
import { ScrollArea } from "@servicenow/ui-react/ScrollArea";

const notes = Array.from({ length: 24 }, (_, i) => ({
	id: `note-${i}`,
	text: `Work note ${i + 1} — callback attempted.`,
}));

export default function Example() {
	return (
		// A bounded height is required — without one there is nothing to scroll.
		<ScrollArea style={{ height: 200, maxWidth: 360 }}>
			<ul style={{ margin: 0, paddingInlineStart: 20 }}>
				{notes.map((note) => (
					<li key={note.id}>{note.text}</li>
				))}
			</ul>
		</ScrollArea>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/ScrollArea.props.generated.md) -->
<!-- The below content is automatically added from ./generated/ScrollArea.props.generated.md -->
Also accepts every prop of the Radix `ScrollArea.Root` primitive (from `@radix-ui/react-scroll-area`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `viewportClassName` | `string` | No | - | Extra class on the inner scrolling viewport, not the outer root. |
| `style` | `React.CSSProperties` | No | - | Styles on the root. Give it a bounded `height`/`maxHeight` — without one there is nothing to scroll. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/ScrollArea.types.generated.md) -->
<!-- The below content is automatically added from ./generated/ScrollArea.types.generated.md -->
_`ScrollArea` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## It needs a bounded size

The most common mistake is expecting the component to constrain itself. Nothing
scrolls until the root has a height smaller than its content — from `style`, a
class, or a flex/grid parent:

```tsx
<ScrollArea style={{ height: 240 }}>…</ScrollArea>
<ScrollArea style={{ flex: 1, minHeight: 0 }}>…</ScrollArea>
```

That `minHeight: 0` matters inside a flex column: a flex item's default
`min-height: auto` lets it grow to fit its content, so the height never binds and
nothing scrolls.

## Structure

The component renders a root, a viewport, both scrollbars, and the corner. Your
children go in the viewport, so `className` styles the outer box and
`viewportClassName` styles the scrolling one — padding usually belongs on the
latter:

```tsx
<ScrollArea style={{ height: 240 }} viewportClassName="p-3">…</ScrollArea>
```

## Accessibility

- `aria-label` and other extra props land on the outer root, not the scrolling
  viewport. To name a meaningful region, wrap it in a labelled element:
  `<section aria-label="Work notes"><ScrollArea>…</ScrollArea></section>`.
- The scrollbars are custom elements. Native find-in-page still scrolls the
  viewport, but scroll anchoring and some browser gestures don't apply — one more
  reason to keep these regions small and bounded.
- Content is not hidden from assistive technology when scrolled out of view, so a
  screen-reader user reads the whole list regardless of the visible height.
