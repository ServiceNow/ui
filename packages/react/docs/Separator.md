# Separator

A rule between groups of content.

```ts
import { Separator } from "@servicenow/react-components/Separator";
```

## When to use

- Between sections of a form, a card, or a menu, where whitespace alone isn't
  enough.
- Vertically, between inline items in a row of metadata.

Whitespace is usually the better divider. Reach for a rule when the groups are
genuinely distinct and the layout is dense.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Separator.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Separator.example.tsx -->
```tsx
import { Separator } from "@servicenow/react-components/Separator";

export default function Example() {
	return (
		<div style={{ maxWidth: 360 }}>
			<h3>Details</h3>
			<p>VPN drops every few minutes from the Munich office.</p>

			{/* Between sections — semantic, so it stays in the accessibility tree. */}
			<Separator />

			<h3>Resolution</h3>
			<p>Replaced the concentrator certificate.</p>

			{/* Inside a row — decorative, so assistive technology skips it. */}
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

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Separator.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Separator.props.generated.md -->
A rule between groups of content. Set `orientation="vertical"` for a divider inside a row, and `decorative` when it carries no semantic meaning (so it's hidden from assistive technology).

Accepts every prop of the Radix `Separator.Root` primitive (from `@radix-ui/react-separator`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Separator.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Separator.types.generated.md -->
_`Separator` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Vertical separators need a height

A vertical separator has no intrinsic height and collapses to nothing unless its
container gives it one — a flex row with `align-items: stretch`, or an explicit
value:

```tsx
<Separator orientation="vertical" decorative style={{ height: 16 }} />
```

## `decorative` is the important prop

It decides whether the rule exists for assistive technology:

- **Omit it** when the rule marks a real boundary between sections. It renders as
  `role="separator"`, and a screen-reader user learns the sections are distinct.
- **Set it** when the rule is visual filler — the dots between inline metadata,
  say. It gets `role="none"`, so it isn't announced.

Getting this backwards is the usual mistake: a row of five decorative dividers
announced as five separators is noise.

## Accessibility

- `decorative` as above.
- A separator conveys structure, never content. Don't use one instead of a
  heading; a rule tells a screen-reader user *that* something changed, not *what*.
- Menu components ship their own separators
  ([DropdownMenu](./DropdownMenu.md), [Select](./Select.md),
  [ContextMenu](./ContextMenu.md)) with the right roles for a menu. Use those
  inside menus rather than this one.
