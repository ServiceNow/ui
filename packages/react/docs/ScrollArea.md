# ScrollArea

A scrollable region with styled scrollbars.

Wraps the Radix `ScrollArea` primitive and renders a root `<div>` holding a scrolling viewport, a vertical and a horizontal scrollbar, and a corner.

```ts
import { ScrollArea } from "@servicenow/ui-react/ScrollArea";
```

## When to use

- A bounded region that scrolls independently of the page: a long option list, a
  work-notes stream, a dialog body.

Don't wrap the whole page. Native page scrolling keeps browser behavior that the custom scrollbars replace, such as the OS scrollbar preferences.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/ScrollArea.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/ScrollArea.example.tsx -->
```tsx
import { ScrollArea } from "@servicenow/ui-react/ScrollArea";

const notes = Array.from({ length: 24 }, (_, i) => ({
	id: `note-${i}`,
	text: `Work note ${i + 1}: callback attempted.`,
}));

export default function Example() {
	return (
		// A bounded height is required. Without one there is nothing to scroll.
		<ScrollArea
			style={{
				height: 200,
				maxWidth: 360,
				border: "1px solid var(--ds-border-subtle)",
				borderRadius: "var(--ds-radius-md)",
			}}
		>
			<ul style={{ margin: 0, padding: "8px 12px 8px 32px" }}>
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
| `style` | `React.CSSProperties` | No | - | Styles on the root. Give it a bounded `height`/`maxHeight`. Without one, nothing scrolls. |
| `dir` | `"ltr" \| "rtl"` | No | - |  |
| `asChild` | `boolean` | No | - |  |
| `type` | `"auto" \| "always" \| "scroll" \| "hover"` | No | - |  |
| `scrollHideDelay` | `number` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/ScrollArea.types.generated.md) -->
<!-- The below content is automatically added from ./generated/ScrollArea.types.generated.md -->
_`ScrollArea` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## It needs a bounded size

`ScrollArea` does not size itself. Nothing scrolls until the root is shorter than
its content. Set a height from `style`, a class, or a flex/grid parent:

```tsx
<ScrollArea style={{ height: 240 }}>…</ScrollArea>
<ScrollArea style={{ flex: 1, minHeight: 0 }}>…</ScrollArea>
```

The styled root has `overflow: hidden`, which gives a flex item a minimum size of
0, so `minHeight: 0` is not needed. On the unstyled entry, or a root without
`overflow: hidden`, a flex item's default `min-height: auto` lets it grow to fit
its content. There, set `minHeight: 0` or the height never binds.

## Structure and where props go

| Prop | Lands on |
| --- | --- |
| `className`, `style`, `ref`, `aria-*`, `data-*`, other props | The root `<div class="ds-scroll-root">`. |
| `viewportClassName` | The viewport `<div class="ds-scroll-viewport">` that scrolls. |
| `children` | Inside the viewport. |

The viewport takes no other props. Put padding on `viewportClassName`, not on `className`:

```tsx
<ScrollArea style={{ height: 240 }} viewportClassName="p-3">…</ScrollArea>
```

## Scrollbar visibility

The Radix `type` prop passes through to the root. It defaults to `"hover"`.

| `type` | Scrollbars are visible |
| --- | --- |
| `"hover"` (default) | While the pointer is over the area and the content overflows, then hidden after `scrollHideDelay` (default 600 ms). |
| `"scroll"` | While scrolling, then hidden after `scrollHideDelay`. |
| `"auto"` | Whenever the content overflows. |
| `"always"` | Always. |

Both scrollbars are always mounted, so the viewport scrolls on either axis when
content overflows. Set `dir="rtl"` on the root for right-to-left layouts.

## Accessibility

- `aria-label` and other extra props land on the root, not the scrolling
  viewport. To name a meaningful region, wrap it in a labelled element:
  `<section aria-label="Work notes"><ScrollArea>…</ScrollArea></section>`.
- The viewport has no `tabIndex`, and `ScrollArea` gives you no way to set one on
  it. Keyboard focus reaches the content only through focusable elements inside
  it. Include a focusable element (a link or button) in the content, or render
  the region as a list of focusable items.
- Scrolled-out content stays in the DOM, so a screen reader reads all of it
  regardless of the visible height.
