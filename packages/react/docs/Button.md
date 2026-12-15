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

			{/* Icons before or after the label, and an icon-only button. */}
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
| `loading` | `boolean` | No | `false` | Show a spinner over the content and ignore clicks while async work runs. |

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

`className`, `ref` (an `HTMLButtonElement`) and rest props go on the `<button>`. The element has the classes `ds-button`, `ds-button--{variant}` and `ds-button--{size}`, plus `ds-button--icon` when `iconOnly` is set.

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

## Icons

`startIcon` and `endIcon` render inside `<span class="ds-button__icon">`, before and after `children`. The span is not hidden from assistive technology. If an icon is decorative, set `aria-hidden` on the icon element.

`iconOnly` expects one icon as `children` and no text. Nothing then names the button, so set `aria-label`:

```tsx
<Button variant="bare" iconOnly aria-label="Delete attachment">
	<TrashIcon />
</Button>
```

## Loading

Set `loading` while async work runs. The button shows a spinner over its label and keeps its width. It ignores clicks. A `type="submit"` button does not submit its form.

```tsx
<Button loading={saving} onClick={save}>
	Save
</Button>
```

## Accessibility

- An icon-only button needs `aria-label`. Without one the button's accessible name is empty.
- `disabled` removes the button from the tab order, so a keyboard user can't reach it to learn why it is off. If the reason matters, keep the button enabled and explain on click.
- A `disabled` button is not focusable, so a [Tooltip](./Tooltip.md) on the button itself can't open on focus. Put the tooltip on a wrapping element.
- `loading` sets `aria-busy` and `aria-disabled`, not `disabled`, so the button keeps focus. Don't rely on `aria-busy` alone to tell users the work finished. Report the result somewhere that is announced, such as a [NotificationMessage](./NotificationMessage.md).
