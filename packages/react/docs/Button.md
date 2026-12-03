# Button

A clickable action, with variants for how much weight it should carry.

```ts
import { Button } from "@servicenow/ui-react/Button";
```

## When to use

- To run an action — save, delete, add, cancel.
- To open a dialog, menu, or popover (pass it through `asChild` on that
  component's trigger).

For navigation, use an `<a>`. A button that changes the URL confuses keyboard
and screen-reader users, who expect Enter on a link and Space on a button.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Button.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Button.example.tsx -->
```tsx
import { Button } from "@servicenow/ui-react/Button";
import { PlusIcon, TrashIcon } from "@servicenow/ui-react/icons";

export default function Example() {
	return (
		<div style={{ display: "flex", gap: 8, alignItems: "center" }}>
			<Button onClick={() => console.log("saved")}>Save</Button>
			<Button variant="secondary">Cancel</Button>
			<Button variant="tertiary" startIcon={<PlusIcon />}>
				Add note
			</Button>
			<Button variant="negative" startIcon={<TrashIcon />}>
				Delete
			</Button>
			<Button variant="bare" size="sm">
				Skip
			</Button>
			<Button variant="bare" iconOnly aria-label="Delete attachment">
				<TrashIcon />
			</Button>
			<Button disabled>Unavailable</Button>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Button.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Button.props.generated.md -->
Also accepts every prop of `React.ButtonHTMLAttributes<HTMLButtonElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `variant` | `ButtonVariant` | No | `"primary"` | Visual emphasis. |
| `size` | `ButtonSize` | No | `"md"` | Height/padding scale. |
| `iconOnly` | `boolean` | No | `false` | Render as a square icon button — equal padding, no text gap. Pass a single icon as `children` and set an `aria-label`. |
| `startIcon` | `React.ReactNode` | No | - | Icon rendered before the label. |
| `endIcon` | `React.ReactNode` | No | - | Icon rendered after the label. |
<!-- MARKDOWN-AUTO-DOCS:END -->

`type` defaults to `"button"`, not the HTML default of `"submit"` — a button
inside a form won't submit it unless you ask for that explicitly:

```tsx
<Button type="submit">Save</Button>
```

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Button.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Button.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `ButtonVariant` | `'primary' \| 'secondary' \| 'tertiary' \| 'negative' \| 'bare'` | Visual emphasis of a button. One `primary` per view; `negative` for destructive actions; `bare` for chrome that shouldn't compete with content. |
| `ButtonSize` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | Button height/padding scale. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Choosing a variant

| Variant | Use it for |
| --- | --- |
| `primary` | The one action the view is about. At most one per view. |
| `secondary` | Real alternatives to the primary action — Cancel, Back. |
| `tertiary` | Useful-but-quiet actions that still need a visible edge. |
| `negative` | Destructive actions. Always confirm first — see [AlertDialog](./AlertDialog.md). |
| `bare` | Chrome that shouldn't compete with content: toolbar icons, row actions. |

## Icons

`startIcon` and `endIcon` sit either side of the label in a plain span that
isn't hidden from assistive technology, so an icon is announced unless the icon
itself is hidden. The label carries the meaning, so pass `aria-hidden` on
decorative icon elements.

`iconOnly` drops the label entirely, which means nothing announces the button
unless you name it:

```tsx
<Button variant="bare" iconOnly aria-label="Delete attachment">
	<TrashIcon />
</Button>
```

## Accessibility

- An icon-only button needs `aria-label`. Without one it announces as "button".
- `disabled` removes the button from the tab order, so a keyboard user can't
  reach it to find out why it's off. When the reason matters, keep the button
  enabled and explain on click, or pair it with a [Tooltip](./Tooltip.md) on a
  wrapping element (a tooltip on a disabled button never fires).
- Async work should disable the button and change its label (`"Saving…"`) so the
  state change is announced rather than only shown.
