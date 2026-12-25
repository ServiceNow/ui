# Button

A clickable action, with variants for how much weight it should carry.

Renders a native `<button>`.

## When to use

- To run an action: save, delete, add, cancel.
- To open a dialog, menu, or popover: render `<Button>` inside that component's
  trigger and set `asChild` on the trigger. `Button` forwards its ref and rest props, so the trigger can attach to it.

For navigation, use an `<a>`. Users expect a link to respond to Enter and a button to respond to Space.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Button.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Button.example.tsx -->
```tsx
import { Button } from "@servicenow/ui-react/Button";
import {
	DownloadIcon,
	GearIcon,
	PlusIcon,
	SpinnerIcon,
	TrashIcon,
} from "@servicenow/ui-react/icons";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16 }}>
			{/* Variants. */}
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: 8,
					alignItems: "center",
				}}
			>
				<Button>Primary</Button>
				<Button variant="secondary">Secondary</Button>
				<Button variant="tertiary">Tertiary</Button>
				<Button variant="negative">Negative</Button>
				<Button variant="bare">Bare</Button>
				<Button disabled>Disabled</Button>
			</div>

			{/* Sizes. */}
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: 8,
					alignItems: "center",
				}}
			>
				<Button size="sm">Small</Button>
				<Button size="md">Medium</Button>
				<Button size="lg">Large</Button>
			</div>

			{/* Icons before or after the label, an icon-only button, and a pending action. */}
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: 8,
					alignItems: "center",
				}}
			>
				<Button startIcon={<PlusIcon />}>Create item</Button>
				<Button variant="secondary" endIcon={<DownloadIcon />}>
					Export
				</Button>
				<Button variant="bare" iconOnly aria-label="Settings">
					<GearIcon />
				</Button>
				<Button variant="negative" startIcon={<TrashIcon />}>
					Delete
				</Button>
				<Button startIcon={<SpinnerIcon aria-hidden="true" />} disabled>
					Saving…
				</Button>
			</div>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- PROPS-EXPLORER children="Save" iconChildren="iconOnly:GearIcon" attrs="disabled:boolean type:button|submit|reset aria-label:text=Settings" -->

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Button.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Button.props.generated.md -->
### `Button`

A labelled button, or with `iconOnly` a square icon button that needs an `aria-label`. The two can't mix.

One of `ButtonLabelProps` or `ButtonIconOnlyProps`, documented below — the two are mutually exclusive.

### `ButtonCommonProps`

Props accepted by every button.

Also accepts every prop of `React.ButtonHTMLAttributes<HTMLButtonElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `variant` | `ButtonVariant` | No | `"primary"` | Visual emphasis. |
| `size` | `ButtonSize` | No | `"md"` | Height/padding scale. |
| `fullWidth` | `boolean` | No | `false` | Stretch the button to the full width of its container. |

### `ButtonLabelProps`

A button with a text label, and optionally an icon on either side.

Also accepts every prop of `ButtonCommonProps`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `iconOnly` | `false` | No | `false` | Set `true` for a square icon button; see `ButtonIconOnlyProps`. |
| `startIcon` | `React.ReactNode` | No | - | Icon rendered before the label. |
| `endIcon` | `React.ReactNode` | No | - | Icon rendered after the label. |

### `ButtonIconOnlyProps`

A square button with an icon as `children` and no visible label, so `aria-label` is required. It has no `startIcon` or `endIcon`.

Also accepts every prop of `ButtonCommonProps`.

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `iconOnly` | `true` | Yes | - | Render as a square icon button: equal padding, no text gap. |
| `aria-label` | `string` | Yes | - | The button's accessible name, since it has no visible label. |
<!-- MARKDOWN-AUTO-DOCS:END -->

`className`, `ref` (an `HTMLButtonElement`) and rest props go on the `<button>`. The element has the classes `ds-button`, `ds-button--{variant}` and `ds-button--{size}`, plus `ds-button--icon` when `iconOnly` is set and `ds-button--full-width` when `fullWidth` is set.

`type` defaults to `"button"`, not the HTML default of `"submit"`. A button inside a form does not submit it unless you set `type="submit"`:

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
| `secondary` | Real alternatives to the primary action: Cancel, Back. |
| `tertiary` | Useful-but-quiet actions that still need a visible edge. |
| `negative` | Destructive actions. Confirm first with [AlertDialog](./AlertDialog.md). |
| `bare` | Chrome that shouldn't compete with content: toolbar icons, row actions. |

## Sizes

| `size` | Height | Icon slot |
| --- | --- | --- |
| `xs` | 24px | 16px |
| `sm` | 32px | 16px |
| `md` (default) | 40px | 16px |
| `lg` | 48px | 20px |
| `xl` | 56px | 20px |

With `iconOnly`, the button is square: its width follows the height of the chosen `size`.

## Laying out actions

A container with two or three actions uses one of two layouts. Give the buttons in one group the same kind of width and alignment.

| Layout | Use it when | How |
| --- | --- | --- |
| One right-aligned row | The labels fit on one line. Use this in dialogs, cards, and popovers. | Put the buttons in `DialogFooter`, `CardFooter`, or `PopoverFooter`. Put the primary action last. |
| Stacked, full width | The container is too narrow for one row, for example a side panel on a small screen. | Set `fullWidth` on each button, in a column with a gap. Put the primary action first. |

The footers wrap their buttons onto a new line when the row is too narrow. If your actions often wrap, use the stacked layout.

```tsx
<PopoverFooter>
	<Button variant="secondary">Cancel</Button>
	<Button>Book desk</Button>
</PopoverFooter>

<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
	<Button fullWidth>Book desk</Button>
	<Button variant="secondary" fullWidth>
		Check in
	</Button>
</div>
```

`fullWidth` sets `width: 100%`. Without it, a button is only as wide as its label, even in a column flex container.

## Icons

`startIcon` and `endIcon` render inside `<span class="ds-button__icon">`, before and after `children`. The span is not hidden from assistive technology. If an icon is decorative, set `aria-hidden` on the icon element.

`iconOnly` expects one icon as `children` and no text. Nothing then names the button, so set `aria-label`:

```tsx
<Button variant="bare" iconOnly aria-label="Delete attachment">
	<TrashIcon />
</Button>
```

## Accessibility

- An icon-only button needs `aria-label`. Without one the button's accessible name is empty.
- `disabled` removes the button from the tab order, so a keyboard user can't reach it to learn why it is off. If the reason matters, keep the button enabled and explain on click.
- A `disabled` button is not focusable, so a [Tooltip](./Tooltip.md) on the button itself can't open on focus. Put the tooltip on a wrapping element.
- While async work runs, `Button` has no pending state. Guard the click handler against repeat clicks and show progress in the label (`"Saving…"`).
