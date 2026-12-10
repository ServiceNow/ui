# Icons

The icon set the components use themselves, re-exported from `@radix-ui/react-icons`.

```ts
import { PlusIcon } from "@servicenow/ui-react/icons";
```

## When to use

- For an icon in a [Button](./Button.md) (`startIcon`, `endIcon`, or the child of an `iconOnly` button), a menu item, or beside text.

Import icons from `@servicenow/ui-react/icons`, not from `@radix-ui/react-icons`. That package is a dependency of this one, not of your app. A direct import works only while your package manager hoists it.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/icons.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/icons.example.tsx -->
```tsx
import { Button } from "@servicenow/ui-react/Button";
import {
	ExclamationTriangleIcon,
	MagnifyingGlassIcon,
	PlusIcon,
} from "@servicenow/ui-react/icons";

export default function Example() {
	return (
		<div
			style={{
				display: "flex",
				flexWrap: "wrap",
				gap: 8,
				alignItems: "center",
			}}
		>
			{/* Beside a label: the label names the button. */}
			<Button variant="secondary" startIcon={<PlusIcon />}>
				Add note
			</Button>

			{/* On its own: the button needs an aria-label. */}
			<Button variant="bare" iconOnly aria-label="Search">
				<MagnifyingGlassIcon />
			</Button>

			{/* Decorative, next to text that says the same thing. */}
			<span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
				<ExclamationTriangleIcon aria-hidden="true" />
				SLA breached
			</span>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Names

This entry re-exports every icon in [Radix Icons](https://www.radix-ui.com/icons). Each name is PascalCase and ends in `Icon`. The entry adds no icons of its own.

Names follow the icon gallery: `magnifying-glass` there is `MagnifyingGlassIcon` here. Several names end in a number (`Pencil1Icon`, `Cross2Icon`). A wrong name is a type error, so check the gallery or let your editor complete the import.

Icons for common actions:

| For | Icon |
| --- | --- |
| Add, create | `PlusIcon` |
| Edit | `Pencil1Icon` |
| Delete | `TrashIcon` |
| Search | `MagnifyingGlassIcon` |
| Close, clear | `Cross2Icon` |
| More actions | `DotsHorizontalIcon`, `DotsVerticalIcon` |
| Filter | `MixerHorizontalIcon` |
| Refresh | `ReloadIcon` |
| Copy | `CopyIcon` |
| Download, upload | `DownloadIcon`, `UploadIcon` |
| Opens elsewhere | `ExternalLinkIcon` |
| Expand, next | `ChevronDownIcon`, `ChevronRightIcon` |
| Back | `ArrowLeftIcon` |
| Info, warning | `InfoCircledIcon`, `ExclamationTriangleIcon` |
| Success, error | `CheckCircledIcon`, `CrossCircledIcon` |
| Date, time | `CalendarIcon`, `ClockIcon` |
| Person | `PersonIcon` |
| Settings | `GearIcon` |
| Notifications | `BellIcon` |
| Document | `FileTextIcon` |

## Props

Each icon is a `forwardRef` component that renders an `<svg>`.

- The default size is `width="15" height="15"`. Set `width` and `height` to resize it.
- The default `color` prop is `"currentColor"`, which the icon sets as the path `fill`. The icon follows the surrounding text color.
- The icon spreads other SVG attributes (`className`, `style`, `aria-*`) onto the `<svg>`, and `ref` reaches it. The type sets `children` to `never`.
- `color` sets the path `fill`. To tint an icon with CSS `color`, leave `color` at its `"currentColor"` default.

## Accessibility

The icons set no `aria-hidden`, `role` or title, so an icon has no accessible name.

- If a label sits next to the icon, set `aria-hidden="true"` on the icon.
- For an `iconOnly` [Button](./Button.md), set `aria-label` on the button, as in the example above.
- A standalone meaningful icon needs `role="img"` and an `aria-label` on the icon.
