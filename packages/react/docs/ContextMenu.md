# ContextMenu

A menu opened by right-click (or long-press) on a target region.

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
} from "@servicenow/react-components/ContextMenu";
```

## When to use

- To offer shortcuts on a list row or a canvas item, as an accelerator.

Never as the only route to an action. Right-click is undiscoverable, unavailable
on touch beyond long-press, and awkward from the keyboard. Everything here should
also be reachable from a visible [DropdownMenu](./DropdownMenu.md) or toolbar.

The API mirrors [DropdownMenu](./DropdownMenu.md) part for part; the difference is
only what opens it and where it appears (at the pointer, not anchored to a
trigger).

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
} from "@servicenow/react-components/ContextMenu";

export default function Example() {
	return (
		<ContextMenu>
			<ContextMenuTrigger asChild>
				<div
					style={{
						padding: 24,
						border: "1px dashed var(--ds-color-border, #ccc)",
						borderRadius: 6,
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

Accepts every prop of `ContextMenuContentProps` (from `@radix-ui/react-context-menu`).

### `ContextMenuItem`

Also accepts every prop of the Radix `Context.Item` primitive (from `@radix-ui/react-context-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `shortcut` | `React.ReactNode` | No | - | Keyboard hint shown right-aligned in the row (e.g. `⌘C`). Display only — binding the key is up to you. |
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

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/ContextMenu.types.generated.md) -->
<!-- The below content is automatically added from ./generated/ContextMenu.types.generated.md -->
_`ContextMenu` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Parts

| Part | What it does |
| --- | --- |
| `ContextMenu` | Root. Owns open state. |
| `ContextMenuTrigger` | The region that responds to right-click. Use `asChild`. |
| `ContextMenuContent` | The menu surface, portaled to `<body>`. |
| `ContextMenuLabel` | A non-selectable heading. |
| `ContextMenuItem` | A command row. Supports `shortcut` and `variant="negative"`. |
| `ContextMenuCheckboxItem` | A row with a checkmark. |
| `ContextMenuRadioGroup` / `ContextMenuRadioItem` | One-of-many rows. |
| `ContextMenuSub` / `ContextMenuSubTrigger` / `ContextMenuSubContent` | A nested submenu. |
| `ContextMenuSeparator` | A rule between groups. |
| `ContextMenuGroup` | Groups items without a visible heading. |

## Accessibility

- Provide the same actions elsewhere. Assume some users will never find this menu.
- `shortcut` is display text only. It renders the hint; binding the key is yours.
- `ContextMenuTrigger` needs a focusable target if you want keyboard users to
  reach the menu at all (the Menu key / Shift-F10 opens it on a focused element),
  so give the trigger element `tabIndex={0}` when it isn't already interactive.
- Items are `<div role="menuitem">` rather than buttons, so type-ahead and arrow
  keys work but the item won't submit a form. Do the work in `onSelect`.
