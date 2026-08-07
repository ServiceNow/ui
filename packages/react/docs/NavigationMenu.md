# NavigationMenu

A horizontal nav bar whose items can open panels of links.

```ts
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	NavigationMenuViewport,
} from "@servicenow/react-components/NavigationMenu";
```

## When to use

- For an app's top-level navigation, where some sections need a panel of links.

This is for **navigation** — items that change the URL. For a menu of actions use
[DropdownMenu](./DropdownMenu.md); the two look similar but announce very
differently, and the semantics here (a `<nav>` of links) are what let assistive
technology treat the bar as a landmark.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/NavigationMenu.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/NavigationMenu.example.tsx -->
```tsx
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	NavigationMenuViewport,
} from "@servicenow/react-components/NavigationMenu";

export default function Example() {
	return (
		<NavigationMenu>
			<NavigationMenuList>
				<NavigationMenuItem>
					<NavigationMenuTrigger>Incidents</NavigationMenuTrigger>
					<NavigationMenuContent>
						<NavigationMenuLink href="/incident_list.do">
							All incidents
						</NavigationMenuLink>
						<NavigationMenuLink href="/incident_list.do?sysparm_query=active=true">
							Open incidents
						</NavigationMenuLink>
					</NavigationMenuContent>
				</NavigationMenuItem>

				<NavigationMenuItem>
					<NavigationMenuTrigger>Requests</NavigationMenuTrigger>
					<NavigationMenuContent>
						<NavigationMenuLink href="/sc_request_list.do">
							My requests
						</NavigationMenuLink>
					</NavigationMenuContent>
				</NavigationMenuItem>

				{/* A plain link needs no trigger or content. */}
				<NavigationMenuItem>
					<NavigationMenuLink href="/kb_view.do">Knowledge</NavigationMenuLink>
				</NavigationMenuItem>
			</NavigationMenuList>

			{/* Where the open panel renders. Omit it and panels render in place. */}
			<NavigationMenuViewport />
		</NavigationMenu>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NavigationMenu.props.generated.md) -->
<!-- The below content is automatically added from ./generated/NavigationMenu.props.generated.md -->
### `NavigationMenu`

Accepts every prop of `NavigationMenuProps` (from `@radix-ui/react-navigation-menu`).

### `NavigationMenuList`

Accepts every prop of `NavigationMenuListProps` (from `@radix-ui/react-navigation-menu`).

### `NavigationMenuItem`

Accepts every prop of `NavigationMenuItemProps` (from `@radix-ui/react-navigation-menu`).

### `NavigationMenuTrigger`

Accepts every prop of `NavigationMenuTriggerProps` (from `@radix-ui/react-navigation-menu`).

### `NavigationMenuLink`

Accepts every prop of `NavigationMenuLinkProps` (from `@radix-ui/react-navigation-menu`).

### `NavigationMenuContent`

Accepts every prop of `NavigationMenuContentProps` (from `@radix-ui/react-navigation-menu`).

### `NavigationMenuViewport`

Accepts every prop of `NavigationMenuViewportProps` (from `@radix-ui/react-navigation-menu`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NavigationMenu.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NavigationMenu.types.generated.md -->
_`NavigationMenu` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Parts

| Part | Element | What it does |
| --- | --- | --- |
| `NavigationMenu` | `<nav>` | Root. Owns which item is open. |
| `NavigationMenuList` | `<ul>` | The row of items. |
| `NavigationMenuItem` | `<li>` | One item — a link, or a trigger plus content. |
| `NavigationMenuTrigger` | `<button>` | Opens the item's panel. Appends a caret. |
| `NavigationMenuContent` | `<div>` | The panel of links. |
| `NavigationMenuLink` | `<a>` | A link, in the bar or in a panel. |
| `NavigationMenuViewport` | `<div>` | Where open panels render. |

## The viewport

With a `NavigationMenuViewport`, every panel renders in that one shared box —
which is what lets panels animate between sizes as the user moves along the bar.
Place it after the list, inside the root. Omit it and each panel renders inside
its own item instead.

## Marking the current page

Set `active` on the link for the current route so it's styled and announced as
current:

```tsx
<NavigationMenuLink href="/incident_list.do" active={pathname === "/incident_list.do"}>
	All incidents
</NavigationMenuLink>
```

With a router, keep the semantics by passing `asChild`:

```tsx
<NavigationMenuLink asChild>
	<Link to="/incidents">Incidents</Link>
</NavigationMenuLink>
```

## Accessibility

- The root is a real `<nav>`. Give it an `aria-label` when a page has more than one
  nav, so they can be told apart.
- Radix handles arrow-key movement along the bar, Escape to close, and focus
  moving into an open panel.
- A trigger is a button, not a link — it opens a panel and navigates nowhere. If
  a section is both a destination and a parent, add a link for the section itself
  as the first item in its panel.
