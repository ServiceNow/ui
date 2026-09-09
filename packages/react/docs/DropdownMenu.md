# DropdownMenu

A menu of commands anchored to a button.

```ts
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
} from "@servicenow/react-components/DropdownMenu";
```

## When to use

- For an overflow ("…") menu of record or row actions.
- For view options — density, grouping, which columns show.

This is a menu of **actions**, not a form control. To pick a value that gets
saved, use [Select](./Select.md): it's labelled as a field, participates in
validation, and announces itself as a combobox rather than a menu.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/DropdownMenu.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/DropdownMenu.example.tsx -->
```tsx
import { DotsHorizontalIcon } from "@radix-ui/react-icons";
import { Button } from "@servicenow/react-components/Button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@servicenow/react-components/DropdownMenu";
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

			<DropdownMenuContent align="end">
				<DropdownMenuItem shortcut="⌘S">Save</DropdownMenuItem>
				<DropdownMenuItem shortcut="⌘D">Duplicate</DropdownMenuItem>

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

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/DropdownMenu.props.generated.md) -->
<!-- The below content is automatically added from ./generated/DropdownMenu.props.generated.md -->
### `DropdownMenu`

Accepts every prop of `DropdownMenuProps` (from `@radix-ui/react-dropdown-menu`).

### `DropdownMenuTrigger`

Accepts every prop of `DropdownMenuTriggerProps` (from `@radix-ui/react-dropdown-menu`).

### `DropdownMenuGroup`

Accepts every prop of `DropdownMenuGroupProps` (from `@radix-ui/react-dropdown-menu`).

### `DropdownMenuSub`

Accepts every prop of `DropdownMenuSubProps` (from `@radix-ui/react-dropdown-menu`).

### `DropdownMenuRadioGroup`

Accepts every prop of `DropdownMenuRadioGroupProps` (from `@radix-ui/react-dropdown-menu`).

### `DropdownMenuContent`

The menu surface, portaled to `<body>` so it can't be clipped by an `overflow: hidden` ancestor. Defaults `sideOffset` to `6`.

Accepts every prop of the Radix `Dropdown.Content` primitive (from `@radix-ui/react-dropdown-menu`).

### `DropdownMenuItem`

Also accepts every prop of the Radix `Dropdown.Item` primitive (from `@radix-ui/react-dropdown-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `shortcut` | `React.ReactNode` | No | - | Keyboard hint shown right-aligned in the row (e.g. `⌘K`). Display only — binding the key is up to you. |
| `variant` | `'negative' \| 'bare'` | No | `"bare"` | `"negative"` styles the row as destructive. |

### `DropdownMenuCheckboxItem`

A menu row with a checkmark indicator. Controlled via `checked`/`onCheckedChange`.

Accepts every prop of the Radix `Dropdown.CheckboxItem` primitive (from `@radix-ui/react-dropdown-menu`).

### `DropdownMenuRadioItem`

A menu row with a dot indicator, for one-of-many choices. Must be nested in a `DropdownMenuRadioGroup`, which owns the selected `value`.

Accepts every prop of the Radix `Dropdown.RadioItem` primitive (from `@radix-ui/react-dropdown-menu`).

### `DropdownMenuLabel`

Accepts every prop of `DropdownMenuLabelProps` (from `@radix-ui/react-dropdown-menu`).

### `DropdownMenuSeparator`

Accepts every prop of `DropdownMenuSeparatorProps` (from `@radix-ui/react-dropdown-menu`).

### `DropdownMenuSubTrigger`

Accepts every prop of `DropdownMenuSubTriggerProps` (from `@radix-ui/react-dropdown-menu`).

### `DropdownMenuSubContent`

Accepts every prop of `DropdownMenuSubContentProps` (from `@radix-ui/react-dropdown-menu`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/DropdownMenu.types.generated.md) -->
<!-- The below content is automatically added from ./generated/DropdownMenu.types.generated.md -->
_`DropdownMenu` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Parts

| Part | What it does |
| --- | --- |
| `DropdownMenu` | Root. Owns `open` / `onOpenChange`. |
| `DropdownMenuTrigger` | The button. Use `asChild` to keep your own. |
| `DropdownMenuContent` | The surface, portaled to `<body>`. Accepts `side` / `align`. |
| `DropdownMenuLabel` | A non-selectable heading. |
| `DropdownMenuItem` | A command row. Supports `shortcut` and `variant="negative"`. |
| `DropdownMenuCheckboxItem` | A row with a checkmark, for independent toggles. |
| `DropdownMenuRadioGroup` / `DropdownMenuRadioItem` | One-of-many rows. |
| `DropdownMenuSub` / `DropdownMenuSubTrigger` / `DropdownMenuSubContent` | A nested submenu. |
| `DropdownMenuSeparator` | A rule between groups. |
| `DropdownMenuGroup` | Groups items without a visible heading. |

## Placement

`DropdownMenuContent` defaults `sideOffset` to `6`; `side` and `align` come from
Radix and collision-flip automatically. For a right-aligned overflow button,
`align="end"` keeps the menu inside the viewport:

```tsx
<DropdownMenuContent align="end" side="bottom">…</DropdownMenuContent>
```

## Closing behaviour

Selecting an item closes the menu. To keep it open — useful for a column-picker of
checkbox items — prevent the default in `onSelect`:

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

- An icon-only trigger needs `aria-label` — see [Button](./Button.md).
- Arrow keys, Home/End, type-ahead, and Escape are wired by Radix.
- `shortcut` renders a display hint only; binding the key is yours.
- Items are `<div role="menuitem">`, so an item can't submit a form. Do the work in
  `onSelect` / `onClick`.
- A `negative` item still needs a confirmation step for anything irreversible — see
  [AlertDialog](./AlertDialog.md).
