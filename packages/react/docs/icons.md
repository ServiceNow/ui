# icons

The icon set the components use themselves, re-exported.

```ts
import { PlusIcon } from "@servicenow/nui-react/icons";
```

## When to use

- For an icon in a `Button` (`startIcon`, `endIcon`, or the child of an
  `iconOnly` button), a menu item, or beside text.

Import icons from here, not from `@radix-ui/react-icons`. That package is a
dependency of this one, not of your app, so importing it directly only works
while your package manager happens to hoist it.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/icons.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/icons.example.tsx -->
```tsx
import { Button } from "@servicenow/nui-react/Button";
import {
	ExclamationTriangleIcon,
	MagnifyingGlassIcon,
	PlusIcon,
} from "@servicenow/nui-react/icons";

export default function Example() {
	return (
		<div style={{ display: "flex", gap: 8, alignItems: "center" }}>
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

This entry re-exports every icon in [Radix Icons](https://www.radix-ui.com/icons):
about 320, each a PascalCase name ending in `Icon`. Names come from the icon
gallery, so `magnifying-glass` there is `MagnifyingGlassIcon` here, and a few
carry a number (`Pencil1Icon`, `Cross2Icon`). A wrong name is a type error, so
don't guess; check the gallery, or let your editor complete the import.

Common ones:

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

Each icon is an `<svg>`, 15 × 15 by default, drawn in `currentColor` so it takes
the surrounding text color. It accepts every SVG attribute; set `width` and
`height` to resize it.

## Accessibility

An icon has no accessible name of its own. Next to a label, the label names the
control, so hide a purely decorative icon with `aria-hidden="true"`. An
`iconOnly` button has nothing else to read, so give the button an
`aria-label`, as in the example above.
