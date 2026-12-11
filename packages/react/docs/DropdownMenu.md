# DropdownMenu

A menu of commands anchored to a button.

Wraps Radix `DropdownMenu`. The trigger gets `aria-haspopup="menu"` and the content renders in a portal as `role="menu"`.

## When to use

- For an overflow ("…") menu of record or row actions.
- For view options: density, grouping, which columns show.

A dropdown menu lists **actions**, not a form control. To pick a value that gets saved, use [Select](./Select.md). It is labelled as a field, takes part in validation, and announces itself as a combobox rather than a menu. To open a menu from a right-click, use [ContextMenu](./ContextMenu.md).

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/DropdownMenu.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/DropdownMenu.example.tsx -->
```tsx
import { Button } from "@servicenow/ui-react/Button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@servicenow/ui-react/DropdownMenu";
import { DotsHorizontalIcon } from "@servicenow/ui-react/icons";
import { useState } from "react";

export default function Example() {
	const [density, setDensity] = useState("comfortable");
	const [showClosed, setShowClosed] = useState(false);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="bare" iconOnly aria-label="Record actions">
					<DotsHorizontalIcon />
				</Button>
			</DropdownMenuTrigger>

			<DropdownMenuContent align="start">
				<DropdownMenuItem shortcut="⌘S">Save</DropdownMenuItem>
				<DropdownMenuItem shortcut="⌘D">Duplicate</DropdownMenuItem>

				{/* A submenu opens on hover, or with the right arrow key. */}
				<DropdownMenuSub>
					<DropdownMenuSubTrigger>Assign to</DropdownMenuSubTrigger>
					<DropdownMenuSubContent>
						<DropdownMenuItem>Network</DropdownMenuItem>
						<DropdownMenuItem>Service Desk</DropdownMenuItem>
					</DropdownMenuSubContent>
				</DropdownMenuSub>

				<DropdownMenuSeparator />
				<DropdownMenuLabel>Row density</DropdownMenuLabel>
				<DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
					<DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
					<DropdownMenuRadioItem value="comfortable">
						Comfortable
					</DropdownMenuRadioItem>
				</DropdownMenuRadioGroup>

				<DropdownMenuSeparator />
				<DropdownMenuCheckboxItem
					checked={showClosed}
					onCheckedChange={(next) => setShowClosed(next === true)}
				>
					Show closed
				</DropdownMenuCheckboxItem>

				<DropdownMenuSeparator />
				<DropdownMenuItem variant="negative">Delete</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Anatomy

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/DropdownMenu.anatomy.generated.md) -->
<!-- The below content is automatically added from ./generated/DropdownMenu.anatomy.generated.md -->
![DropdownMenu anatomy: DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuCheckboxItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent](./anatomy/DropdownMenu.svg)

```text
<DropdownMenu>
  <DropdownMenuTrigger />                              names DropdownMenuContent (aria-labelledby)
  <DropdownMenuContent>                                controlled by DropdownMenuTrigger (aria-controls)
    <DropdownMenuGroup>                                optional
      <DropdownMenuItem>
        <span class="ds-menu-item__shortcut" />        rendered for you
    <DropdownMenuSeparator />
    <DropdownMenuCheckboxItem>
      <span class="ds-menu-item__indicator" />         rendered for you
    <DropdownMenuLabel />
    <DropdownMenuRadioGroup>
      <DropdownMenuRadioItem />
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>                         names DropdownMenuSubContent (aria-labelledby)
        <svg class="ds-menu-subtrigger__chevron" />    rendered for you
      <DropdownMenuSubContent />                       controlled by DropdownMenuSubTrigger (aria-controls)
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/DropdownMenu.props.generated.md) -->
<!-- The below content is automatically added from ./generated/DropdownMenu.props.generated.md -->
### `DropdownMenu`

Root. Renders no element. `modal` defaults to `true`.

Accepts every prop of `DropdownMenuProps` (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | No | - |  |
| `dir` | `"ltr" \| "rtl"` | No | - |  |
| `open` | `boolean` | No | - |  |
| `defaultOpen` | `boolean` | No | - |  |
| `onOpenChange` | `(open: boolean) => void` | No | - |  |
| `modal` | `boolean` | No | - |  |

### `DropdownMenuTrigger`

Renders `<button>`. The button. Sets `aria-haspopup="menu"`. Use `asChild` to keep your own. Names `DropdownMenuContent` (`aria-labelledby`).

Accepts every prop of `DropdownMenuTriggerProps` (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DropdownMenuGroup`

Renders `<div role="group">`. Optional. Optional wrapper for related items, with no visible heading.

Accepts every prop of `DropdownMenuGroupProps` (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DropdownMenuSub`

Wraps a submenu. Renders no element.

Accepts every prop of `DropdownMenuSubProps` (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | No | - |  |
| `open` | `boolean` | No | - |  |
| `defaultOpen` | `boolean` | No | - |  |
| `onOpenChange` | `(open: boolean) => void` | No | - |  |

### `DropdownMenuRadioGroup`

Renders `<div role="group">`. One-of-many rows. Owns the selected `value`.

Accepts every prop of `DropdownMenuRadioGroupProps` (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `value` | `string` | No | - |  |
| `onValueChange` | `(value: string) => void` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DropdownMenuContent`

Renders `<div role="menu">` with the class `ds-menu-content`. The surface. Portals to `<body>`. `side` and `align` place it, and `sideOffset` defaults to `6`. Controlled by `DropdownMenuTrigger` (`aria-controls`).

The menu surface, portaled to `<body>` so it can't be clipped by an `overflow: hidden` ancestor. Defaults `sideOffset` to `6`.

Accepts every prop of the Radix `Dropdown.Content` primitive (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `forceMount` | `true` | No | - | Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries. |
| `onEscapeKeyDown` | `(event: KeyboardEvent) => void` | No | - |  |
| `onPointerDownOutside` | `(event: PointerDownOutsideEvent) => void` | No | - |  |
| `onFocusOutside` | `(event: FocusOutsideEvent) => void` | No | - |  |
| `onInteractOutside` | `(event: FocusOutsideEvent \| PointerDownOutsideEvent) => void` | No | - |  |
| `onCloseAutoFocus` | `(event: Event) => void` | No | - | Event handler called when auto-focusing on close. Can be prevented. |
| `loop` | `boolean` | No | - | Whether keyboard navigation should loop around |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | No | - |  |
| `sideOffset` | `number` | No | - |  |
| `align` | `"center" \| "start" \| "end"` | No | - |  |
| `alignOffset` | `number` | No | - |  |
| `arrowPadding` | `number` | No | - |  |
| `avoidCollisions` | `boolean` | No | - |  |
| `collisionBoundary` | `Element \| null \| (Element \| null)[]` | No | - |  |
| `collisionPadding` | `number \| Partial<Record<"top" \| "right" \| "bottom" \| "left", number>>` | No | - |  |
| `sticky` | `"partial" \| "always"` | No | - |  |
| `hideWhenDetached` | `boolean` | No | - |  |
| `updatePositionStrategy` | `"always" \| "optimized"` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DropdownMenuItem`

Renders `<div role="menuitem">` with the class `ds-menu-item`. A command row. `onSelect` runs when it is chosen. `variant="negative"` styles it as destructive and sets `data-variant="negative"`. `disabled` dims it and skips it. It can also sit directly in `DropdownMenuContent`.

Also accepts every prop of the Radix `Dropdown.Item` primitive (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `shortcut` | `React.ReactNode` | No | - | Keyboard hint shown right-aligned in the row (e.g. `⌘K`). Display only. Binding the key is up to you. |
| `variant` | `'negative' \| 'bare'` | No | `"bare"` | `"negative"` styles the row as destructive. |
| `onSelect` | `(event: Event) => void` | No | - |  |
| `asChild` | `boolean` | No | - |  |
| `disabled` | `boolean` | No | - |  |
| `textValue` | `string` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DropdownMenuCheckboxItem`

Renders `<div role="menuitemcheckbox">` with the class `ds-menu-checkbox-item`. A row with a checkmark, for independent toggles.

A menu row with a checkmark indicator. Controlled via `checked`/`onCheckedChange`.

Accepts every prop of the Radix `Dropdown.CheckboxItem` primitive (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `onSelect` | `(event: Event) => void` | No | - |  |
| `asChild` | `boolean` | No | - |  |
| `disabled` | `boolean` | No | - |  |
| `checked` | `boolean \| "indeterminate"` | No | - |  |
| `onCheckedChange` | `(checked: boolean) => void` | No | - |  |
| `textValue` | `string` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DropdownMenuRadioItem`

Renders `<div role="menuitemradio">` with the class `ds-menu-radio-item`. A row with a dot. It must sit inside `DropdownMenuRadioGroup`.

A menu row with a dot indicator, for one-of-many choices. Must be nested in a `DropdownMenuRadioGroup`, which owns the selected `value`.

Accepts every prop of the Radix `Dropdown.RadioItem` primitive (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `onSelect` | `(event: Event) => void` | No | - |  |
| `asChild` | `boolean` | No | - |  |
| `value` | `string` | Yes | - |  |
| `disabled` | `boolean` | No | - |  |
| `textValue` | `string` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DropdownMenuLabel`

Renders `<div>` with the class `ds-menu-label`. A non-selectable heading.

Accepts every prop of `DropdownMenuLabelProps` (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DropdownMenuSeparator`

Renders `<div role="separator">` with the class `ds-menu-separator`. A rule between groups.

Accepts every prop of `DropdownMenuSeparatorProps` (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DropdownMenuSubTrigger`

Renders `<div role="menuitem">` with the class `ds-menu-subtrigger`. The row that opens the submenu. Names `DropdownMenuSubContent` (`aria-labelledby`).

Accepts every prop of `DropdownMenuSubTriggerProps` (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `disabled` | `boolean` | No | - |  |
| `textValue` | `string` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `DropdownMenuSubContent`

Renders `<div role="menu">` with the class `ds-menu-content`. The submenu surface. Portals to `<body>` and opens beside its trigger. `sideOffset` defaults to `6`. Controlled by `DropdownMenuSubTrigger` (`aria-controls`).

Accepts every prop of `DropdownMenuSubContentProps` (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `forceMount` | `true` | No | - | Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries. |
| `onEscapeKeyDown` | `(event: KeyboardEvent) => void` | No | - |  |
| `onPointerDownOutside` | `(event: PointerDownOutsideEvent) => void` | No | - |  |
| `onFocusOutside` | `(event: FocusOutsideEvent) => void` | No | - |  |
| `onInteractOutside` | `(event: FocusOutsideEvent \| PointerDownOutsideEvent) => void` | No | - |  |
| `loop` | `boolean` | No | - | Whether keyboard navigation should loop around |
| `sideOffset` | `number` | No | - |  |
| `align` | `"start" \| "end"` | No | - | Controls the direction the subcontent appears from its anchor menu item Default: start |
| `alignOffset` | `number` | No | - |  |
| `arrowPadding` | `number` | No | - |  |
| `avoidCollisions` | `boolean` | No | - |  |
| `collisionBoundary` | `Element \| null \| (Element \| null)[]` | No | - |  |
| `collisionPadding` | `number \| Partial<Record<"top" \| "right" \| "bottom" \| "left", number>>` | No | - |  |
| `sticky` | `"partial" \| "always"` | No | - |  |
| `hideWhenDetached` | `boolean` | No | - |  |
| `updatePositionStrategy` | `"always" \| "optimized"` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.
<!-- MARKDOWN-AUTO-DOCS:END -->

Notes:

- `DropdownMenuContent` and `DropdownMenuSubContent` render the portal for you and default `sideOffset` to `6`.
- `className` and `ref` on each part reach that part's element. `DropdownMenuItem` also takes `shortcut` and `variant`.
- `shortcut` renders a right-aligned hint in a `ds-menu-item__shortcut` span. It doesn't bind the key.
- `variant="negative"` sets `data-variant="negative"` on the row. `"bare"` (default) sets no attribute.

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/DropdownMenu.types.generated.md) -->
<!-- The below content is automatically added from ./generated/DropdownMenu.types.generated.md -->
_`DropdownMenu` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Placement

`side` and `align` come from Radix, and the menu flips on collision. For a right-aligned overflow button, `align="end"` keeps the menu inside the viewport:

```tsx
<DropdownMenuContent align="end" side="bottom">{/* … */}</DropdownMenuContent>
```

## Controlled and uncontrolled

Without `open`, the trigger toggles the menu and Radix tracks the state. With `open`, you own the state and `onOpenChange` reports each open or close request.

## Closing behavior

Selecting an item closes the menu. To keep it open, call `preventDefault` in `onSelect`. That suits a column picker made of checkbox items:

```tsx
<DropdownMenuCheckboxItem
	checked={visible}
	onCheckedChange={setVisible}
	onSelect={(event) => event.preventDefault()}
>
	Assigned to
</DropdownMenuCheckboxItem>
```

## Accessibility

- An icon-only trigger needs `aria-label`. See [Button](./Button.md).
- The trigger opens on a left-button pointer press, or on Enter, Space or Arrow Down. Escape closes the menu.
- Radix wires arrow-key navigation and type-ahead inside the menu.
- On close, focus returns to the trigger. With `modal={false}`, an outside click leaves focus where the user clicked.
- The menu is modal by default. Radix blocks pointer interaction outside it while it is open. Set `modal={false}` on `DropdownMenu` to allow it.
- Items are `<div role="menuitem">`, so an item can't submit a form. Do the work in `onSelect`.
- A `negative` item only changes the style. Irreversible actions still need a confirmation step. See [AlertDialog](./AlertDialog.md).
