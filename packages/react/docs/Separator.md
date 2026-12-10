# Separator

A rule between groups of content.

Wraps the Radix `Separator` primitive and renders a `<div class="ds-separator">`, 1 px thick.

```ts
import { Separator } from "@servicenow/ui-react/Separator";
```

## When to use

- Between sections of a form, a card, or a list, where whitespace alone isn't
  enough.
- Vertically, between inline items in a row of metadata.

Whitespace is the better divider by default. Use a rule when the groups are
distinct and the layout is dense.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Separator.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Separator.example.tsx -->
```tsx
import { Separator } from "@servicenow/ui-react/Separator";

export default function Example() {
	return (
		<div style={{ maxWidth: 360 }}>
			<h3>Details</h3>
			<p>VPN drops every few minutes from the Munich office.</p>

			{/* Between sections: semantic, so it stays in the accessibility tree. */}
			<Separator />

			<h3>Resolution</h3>
			<p>Replaced the concentrator certificate.</p>

			{/* Inside a row: decorative, so assistive technology skips it. */}
			<div
				style={{
					display: "flex",
					gap: 12,
					alignItems: "center",
					marginTop: 16,
				}}
			>
				<span>Priority 2</span>
				<Separator orientation="vertical" decorative style={{ height: 16 }} />
				<span>Network</span>
				<Separator orientation="vertical" decorative style={{ height: 16 }} />
				<span>Munich</span>
			</div>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- PROPS-EXPLORER attrs="orientation:horizontal|vertical decorative:boolean" width="16rem" height="4rem" -->

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Separator.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Separator.props.generated.md -->
A rule between groups of content. Set `orientation="vertical"` for a divider inside a row, and `decorative` when it carries no semantic meaning (so it's hidden from assistive technology).

Accepts every prop of the Radix `Separator.Root` primitive (from `@radix-ui/react-separator`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `orientation` | `"horizontal" \| "vertical"` | No | - | Either `vertical` or `horizontal`. Defaults to `horizontal`. |
| `decorative` | `boolean` | No | - | Whether or not the component is purely decorative. When true, accessibility-related attributes are updated so that that the rendered element is removed from the accessibility tree. |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Separator.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Separator.types.generated.md -->
_`Separator` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Orientation

| `orientation` | Default | CSS | ARIA when not `decorative` |
| --- | --- | --- | --- |
| `"horizontal"` | Yes | `height: 1px; width: 100%`, `--ds-space-3` vertical margin (12px at default density). | `role="separator"` (horizontal is implicit). |
| `"vertical"` | No | `width: 1px; height: 100%; align-self: stretch`, `--ds-space-3` horizontal margin (12px at default density). | `role="separator"` and `aria-orientation="vertical"`. |

An invalid `orientation` value falls back to `"horizontal"`. The element always sets `data-orientation`.

A vertical separator stretches to the height of a flex row. Outside a flex row,
`height: 100%` collapses unless the parent has a definite height. Set one
explicitly:

```tsx
<Separator orientation="vertical" decorative style={{ height: 16 }} />
```

## Decorative or semantic

`decorative` decides whether the rule exists for assistive technology.

| `decorative` | Rendered `role` | Use for |
| --- | --- | --- |
| omitted or `false` | `separator` | A real boundary between sections. |
| `true` | `none` | Visual filler, such as dots between inline metadata. |

A row of five decorative dividers announced as five separators is noise, so
set `decorative` on them. `className`, `ref`, and other props go onto the `<div>`.
A `role` you pass overrides the one `decorative` sets.

## Accessibility

- A separator conveys structure, not content. It does not replace a heading: a
  rule tells a screen-reader user that something changed, not what.
- Menu components ship their own separators ([DropdownMenu](./DropdownMenu.md),
  [Select](./Select.md), [ContextMenu](./ContextMenu.md)) with menu roles. Use
  those inside menus.
