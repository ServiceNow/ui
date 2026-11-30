# ContextMenu

A menu opened by right-click, or by a long press on touch, on a target region.

Wraps Radix `ContextMenu`. The trigger renders a `<span>` and the content renders in a portal.

```ts
import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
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

export default function Example() {
	return (
		<ContextMenu>
			<ContextMenuTrigger asChild>
				<div
					style={{
						padding: 24,
						border: "1px dashed var(--ds-border-default)",
						borderRadius: 12,
					}}
				>
					Right-click this row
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
				<ContextMenuCheckboxItem checked>Watch record</ContextMenuCheckboxItem>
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

### `ContextMenuTrigger`

Accepts every prop of `ContextMenuTriggerProps` (from `@radix-ui/react-context-menu`).

### `ContextMenuGroup`

Accepts every prop of `ContextMenuGroupProps` (from `@radix-ui/react-context-menu`).

### `ContextMenuSub`

Accepts every prop of `ContextMenuSubProps` (from `@radix-ui/react-context-menu`).

### `ContextMenuRadioGroup`

Accepts every prop of `ContextMenuRadioGroupProps` (from `@radix-ui/react-context-menu`).

### `ContextMenuContent`

The menu surface, portaled to `<body>`. Radix fixes its placement to `side="right"`, `sideOffset={2}` and `align="start"` at the pointer. Its props type omits all three, so TypeScript rejects them.

Accepts every prop of `ContextMenuContentProps` (from `@radix-ui/react-context-menu`).

### `ContextMenuItem`

Also accepts every prop of the Radix `Context.Item` primitive (from `@radix-ui/react-context-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `shortcut` | `React.ReactNode` | No | - | Keyboard hint shown right-aligned in the row (e.g. `⌘C`). Display only. Binding the key is up to you. |
| `variant` | `'negative' \| 'bare'` | No | `"bare"` | `"negative"` styles the row as destructive. |

### `ContextMenuCheckboxItem`

Accepts every prop of `ContextMenuCheckboxItemProps` (from `@radix-ui/react-context-menu`).

### `ContextMenuRadioItem`

Accepts every prop of `ContextMenuRadioItemProps` (from `@radix-ui/react-context-menu`).

### `ContextMenuLabel`

Accepts every prop of `ContextMenuLabelProps` (from `@radix-ui/react-context-menu`).

### `ContextMenuSeparator`

Accepts every prop of `ContextMenuSeparatorProps` (from `@radix-ui/react-context-menu`).

### `ContextMenuSubTrigger`

Accepts every prop of `ContextMenuSubTriggerProps` (from `@radix-ui/react-context-menu`).

### `ContextMenuSubContent`

Accepts every prop of `ContextMenuSubContentProps` (from `@radix-ui/react-context-menu`).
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

## Parts

| Part | What it does |
| --- | --- |
| `ContextMenu` | Root. Takes `open`, `onOpenChange` and `modal` (default `true`). It has no `defaultOpen`. |
| `ContextMenuTrigger` | The region that responds to right-click and long press. Use `asChild`. |
| `ContextMenuContent` | The menu surface, portaled to `<body>`. |
| `ContextMenuLabel` | A non-selectable heading. |
| `ContextMenuItem` | A command row (`role="menuitem"`). Supports `shortcut` and `variant="negative"`. |
| `ContextMenuCheckboxItem` | A row with a checkmark. |
| `ContextMenuRadioGroup` and `ContextMenuRadioItem` | One-of-many rows. |
| `ContextMenuSub`, `ContextMenuSubTrigger` and `ContextMenuSubContent` | A nested submenu. The trigger shows a chevron. |
| `ContextMenuSeparator` | A rule between groups. |
| `ContextMenuGroup` | Groups items without a visible heading. |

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
