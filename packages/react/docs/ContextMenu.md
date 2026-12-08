# ContextMenu

A menu opened by right-click, or by a long press on touch, on a target region.

Wraps Radix `ContextMenu`. The trigger renders a `<span>` and the content renders in a portal.

```ts
import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuGroup,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuRadioGroup,
	ContextMenuRadioItem,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
} from "@servicenow/ui-react/ContextMenu";
```

## When to use

- To offer shortcuts on a list row or a canvas item, as an accelerator.

Never make it the only route to an action. Right-click is hard to discover, touch needs a long press, and the keyboard has no built-in way to open the menu. Make every action reachable from a visible [DropdownMenu](./DropdownMenu.md) or toolbar.

ContextMenu has the same parts as [DropdownMenu](./DropdownMenu.md). The differences are what opens it and where it appears: at the pointer, not anchored to a button.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/ContextMenu.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/ContextMenu.example.tsx -->
```tsx
import { Button } from "@servicenow/ui-react/Button";
import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
} from "@servicenow/ui-react/ContextMenu";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@servicenow/ui-react/DropdownMenu";
import { DotsHorizontalIcon } from "@servicenow/ui-react/icons";
import { useState } from "react";

export default function Example() {
	const [watching, setWatching] = useState(true);
	const onWatchingChange = (checked: boolean | "indeterminate") =>
		setWatching(checked === true);

	return (
		<ContextMenu>
			<ContextMenuTrigger asChild>
				<div
					// Focusable, so a keyboard's context-menu key can open it too.
					// biome-ignore lint/a11y/noNoninteractiveTabindex: ContextMenu.md recommends tabIndex={0} on a non-interactive trigger.
					tabIndex={0}
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 12,
						padding: "12px 12px 12px 24px",
						border: "1px dashed var(--ds-border-default)",
						borderRadius: 12,
					}}
				>
					Right-click this row
					{/* Not everyone finds a context menu, so offer the same actions here. */}
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="bare" iconOnly aria-label="Record actions">
								<DotsHorizontalIcon />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuLabel>INC0010023</DropdownMenuLabel>
							<DropdownMenuItem shortcut="⌘O">Open record</DropdownMenuItem>
							<DropdownMenuItem shortcut="⌘C">Copy sys_id</DropdownMenuItem>
							<DropdownMenuSub>
								<DropdownMenuSubTrigger>Assign to</DropdownMenuSubTrigger>
								<DropdownMenuSubContent>
									<DropdownMenuItem>Network</DropdownMenuItem>
									<DropdownMenuItem>Service Desk</DropdownMenuItem>
								</DropdownMenuSubContent>
							</DropdownMenuSub>
							<DropdownMenuSeparator />
							<DropdownMenuCheckboxItem
								checked={watching}
								onCheckedChange={onWatchingChange}
							>
								Watch record
							</DropdownMenuCheckboxItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem variant="negative">Delete</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</ContextMenuTrigger>

			<ContextMenuContent>
				<ContextMenuLabel>INC0010023</ContextMenuLabel>
				<ContextMenuItem shortcut="⌘O">Open record</ContextMenuItem>
				<ContextMenuItem shortcut="⌘C">Copy sys_id</ContextMenuItem>

				<ContextMenuSub>
					<ContextMenuSubTrigger>Assign to</ContextMenuSubTrigger>
					<ContextMenuSubContent>
						<ContextMenuItem>Network</ContextMenuItem>
						<ContextMenuItem>Service Desk</ContextMenuItem>
					</ContextMenuSubContent>
				</ContextMenuSub>

				<ContextMenuSeparator />
				<ContextMenuCheckboxItem
					checked={watching}
					onCheckedChange={onWatchingChange}
				>
					Watch record
				</ContextMenuCheckboxItem>
				<ContextMenuSeparator />
				<ContextMenuItem variant="negative">Delete</ContextMenuItem>
			</ContextMenuContent>
		</ContextMenu>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/ContextMenu.props.generated.md) -->
<!-- The below content is automatically added from ./generated/ContextMenu.props.generated.md -->
### `ContextMenu`

Accepts every prop of `ContextMenuProps` (from `@radix-ui/react-context-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | No | - |  |
| `open` | `boolean` | No | - |  |
| `onOpenChange` | `(open: boolean) => void` | No | - |  |
| `dir` | `"ltr" \| "rtl"` | No | - |  |
| `modal` | `boolean` | No | - |  |

### `ContextMenuTrigger`

Accepts every prop of `ContextMenuTriggerProps` (from `@radix-ui/react-context-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `disabled` | `boolean` | No | - |  |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `ContextMenuGroup`

Accepts every prop of `ContextMenuGroupProps` (from `@radix-ui/react-context-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `ContextMenuSub`

Accepts every prop of `ContextMenuSubProps` (from `@radix-ui/react-context-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | No | - |  |
| `open` | `boolean` | No | - |  |
| `defaultOpen` | `boolean` | No | - |  |
| `onOpenChange` | `(open: boolean) => void` | No | - |  |

### `ContextMenuRadioGroup`

Accepts every prop of `ContextMenuRadioGroupProps` (from `@radix-ui/react-context-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `value` | `string` | No | - |  |
| `onValueChange` | `(value: string) => void` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `ContextMenuContent`

The menu surface, portaled to `<body>`. Radix fixes its placement to `side="right"`, `sideOffset={2}` and `align="start"` at the pointer. Its props type omits all three, so TypeScript rejects them.

Accepts every prop of `ContextMenuContentProps` (from `@radix-ui/react-context-menu`).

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
| `alignOffset` | `number` | No | - |  |
| `arrowPadding` | `number` | No | - |  |
| `avoidCollisions` | `boolean` | No | - |  |
| `collisionBoundary` | `Element \| null \| (Element \| null)[]` | No | - |  |
| `collisionPadding` | `number \| Partial<Record<"top" \| "right" \| "bottom" \| "left", number>>` | No | - |  |
| `sticky` | `"partial" \| "always"` | No | - |  |
| `hideWhenDetached` | `boolean` | No | - |  |
| `updatePositionStrategy` | `"always" \| "optimized"` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `ContextMenuItem`

Also accepts every prop of the Radix `Context.Item` primitive (from `@radix-ui/react-context-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `shortcut` | `React.ReactNode` | No | - | Keyboard hint shown right-aligned in the row (e.g. `⌘C`). Display only. Binding the key is up to you. |
| `variant` | `'negative' \| 'bare'` | No | `"bare"` | `"negative"` styles the row as destructive. |
| `onSelect` | `(event: Event) => void` | No | - |  |
| `asChild` | `boolean` | No | - |  |
| `disabled` | `boolean` | No | - |  |
| `textValue` | `string` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `ContextMenuCheckboxItem`

Accepts every prop of `ContextMenuCheckboxItemProps` (from `@radix-ui/react-context-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `onSelect` | `(event: Event) => void` | No | - |  |
| `asChild` | `boolean` | No | - |  |
| `disabled` | `boolean` | No | - |  |
| `checked` | `boolean \| "indeterminate"` | No | - |  |
| `onCheckedChange` | `(checked: boolean) => void` | No | - |  |
| `textValue` | `string` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `ContextMenuRadioItem`

Accepts every prop of `ContextMenuRadioItemProps` (from `@radix-ui/react-context-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `onSelect` | `(event: Event) => void` | No | - |  |
| `asChild` | `boolean` | No | - |  |
| `value` | `string` | Yes | - |  |
| `disabled` | `boolean` | No | - |  |
| `textValue` | `string` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `ContextMenuLabel`

Accepts every prop of `ContextMenuLabelProps` (from `@radix-ui/react-context-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `ContextMenuSeparator`

Accepts every prop of `ContextMenuSeparatorProps` (from `@radix-ui/react-context-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `ContextMenuSubTrigger`

Accepts every prop of `ContextMenuSubTriggerProps` (from `@radix-ui/react-context-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `disabled` | `boolean` | No | - |  |
| `textValue` | `string` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `ContextMenuSubContent`

Accepts every prop of `ContextMenuSubContentProps` (from `@radix-ui/react-context-menu`).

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

- `ContextMenuContent` and `ContextMenuSubContent` render the portal for you.
- Radix fixes the placement of `ContextMenuContent` to `side="right"`, `sideOffset={2}` and `align="start"` at the pointer. `ContextMenuContentProps` omits `side`, `sideOffset` and `align`, so TypeScript rejects them. From plain JavaScript, Radix overrides them.
- `ContextMenuItem` takes `shortcut` (a right-aligned hint in a `ds-menu-item__shortcut` span) and `variant`. `variant="negative"` sets `data-variant="negative"`.
- `ContextMenuTrigger` also takes `disabled`. When `true`, right-click and long press do nothing and the browser's own menu shows.

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/ContextMenu.types.generated.md) -->
<!-- The below content is automatically added from ./generated/ContextMenu.types.generated.md -->
_`ContextMenu` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Anatomy

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/ContextMenu.anatomy.generated.md) -->
<!-- The below content is automatically added from ./generated/ContextMenu.anatomy.generated.md -->
![ContextMenu anatomy: ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuGroup, ContextMenuItem, ContextMenuSeparator, ContextMenuCheckboxItem, ContextMenuLabel, ContextMenuRadioGroup, ContextMenuRadioItem, ContextMenuSub, ContextMenuSubTrigger, ContextMenuSubContent](./anatomy/ContextMenu.svg)

```text
<ContextMenu>                          open, onOpenChange, modal
  <ContextMenuTrigger />               asChild, disabled
  <ContextMenuContent>
    <ContextMenuGroup>                 optional
      <ContextMenuItem>                variant, onSelect, disabled
        shortcut (rendered for you)    shortcut
    <ContextMenuSeparator />
    <ContextMenuCheckboxItem>          checked, onCheckedChange, disabled
      indicator (rendered for you)     checked
    <ContextMenuLabel />
    <ContextMenuRadioGroup>            value, onValueChange
      <ContextMenuRadioItem />         value, disabled
    <ContextMenuSub>                   open, defaultOpen, onOpenChange
      <ContextMenuSubTrigger>          names ContextMenuSubContent (aria-labelledby)
        chevron (rendered for you)
      <ContextMenuSubContent />        controlled by ContextMenuSubTrigger (aria-controls)
```

| Part | Renders | Class | Props | Notes |
| --- | --- | --- | --- | --- |
| `ContextMenu` | nothing |  | `open`, `onOpenChange`, `modal` | Root. Renders no element. `modal` defaults to `true`. It has no `defaultOpen`. |
| `ContextMenuTrigger` | `<span>` |  | `asChild`, `disabled` | The region that responds to right-click and long press. Use `asChild` to keep your own element. While `disabled`, the browser's own menu shows. |
| `ContextMenuContent` | `<div role="menu">` | `ds-menu-content` |  | The surface. Portals to `<body>`. Radix places it at the pointer with `side="right"`, `sideOffset={2}` and `align="start"`. The props type omits all three. |
| `ContextMenuGroup` | `<div role="group">` |  |  | Optional. Optional wrapper for related items, with no visible heading. |
| `ContextMenuItem` | `<div role="menuitem">` | `ds-menu-item` | `variant`, `onSelect`, `disabled` | A command row. `onSelect` runs when it is chosen. `variant="negative"` styles it as destructive and sets `data-variant="negative"`. `disabled` dims it and skips it. It can also sit directly in `ContextMenuContent`. |
| shortcut (built-in) | `<span>` | `ds-menu-item__shortcut` | `shortcut` | Right-aligned keyboard hint. Display only. It doesn't bind the key. |
| `ContextMenuSeparator` | `<div role="separator">` | `ds-menu-separator` |  | A rule between groups. |
| `ContextMenuCheckboxItem` | `<div role="menuitemcheckbox">` | `ds-menu-checkbox-item` | `checked`, `onCheckedChange`, `disabled` | A row with a checkmark, for independent toggles. |
| indicator (built-in) | `<span>` | `ds-menu-item__indicator` | `checked` | The checkmark. Shows while `checked` is `true` or `"indeterminate"`. `ContextMenuRadioItem` renders the same span with a dot. |
| `ContextMenuLabel` | `<div>` | `ds-menu-label` |  | A non-selectable heading. |
| `ContextMenuRadioGroup` | `<div role="group">` |  | `value`, `onValueChange` | One-of-many rows. Owns the selected `value`. |
| `ContextMenuRadioItem` | `<div role="menuitemradio">` | `ds-menu-radio-item` | `value`, `disabled` | A row with a dot. It must sit inside `ContextMenuRadioGroup`. |
| `ContextMenuSub` | nothing |  | `open`, `defaultOpen`, `onOpenChange` | Wraps a submenu. Renders no element. |
| `ContextMenuSubTrigger` | `<div role="menuitem">` | `ds-menu-subtrigger` |  | The row that opens the submenu. Names `ContextMenuSubContent` (`aria-labelledby`). |
| chevron (built-in) | `<svg>` | `ds-menu-subtrigger__chevron` |  | Points toward the submenu. |
| `ContextMenuSubContent` | `<div role="menu">` | `ds-menu-content` |  | The submenu surface. Portals to `<body>` and opens beside its trigger. Controlled by `ContextMenuSubTrigger` (`aria-controls`). |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Opening

- A `contextmenu` event on the trigger opens the menu at the pointer and suppresses the browser's menu.
- On touch or pen, a press held for 700 ms opens it. Moving, lifting or cancelling the pointer before then cancels the open.
- Selecting an item closes the menu. To keep it open, call `preventDefault` in `onSelect`.

## Controlled and uncontrolled

Without `open`, a right-click or long press on `ContextMenuTrigger` drives the state. With `open`, you own the state and `onOpenChange` reports each open or close request. Don't set `open` to `true` before the user has interacted with the trigger. The menu has no pointer position yet, so Radix anchors it to the top-left corner of the viewport and logs a `console.warn`.

## Accessibility

- Provide the same actions elsewhere. Some users never find this menu.
- `ContextMenuTrigger` has no key handler. Keyboard access depends on the browser sending `contextmenu` to the focused trigger element. Give that element `tabIndex={0}` if it isn't interactive, and still provide a visible alternative.
- Escape closes the menu. Radix wires arrow-key navigation and type-ahead inside it.
- The menu is modal by default. Radix blocks pointer interaction outside it while it is open.
- Items are `<div role="menuitem">`, so an item can't submit a form. Do the work in `onSelect`.
- `shortcut` is display text only. Binding the key is up to you.
