# NavigationMenu

A navigation bar whose items can open panels of links.

Wraps the Radix `NavigationMenu` primitive and renders a `<nav>` containing a `<ul>` of items.

```ts
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	NavigationMenuViewport,
} from "@servicenow/ui-react/NavigationMenu";
```

## When to use

- App-level navigation where some sections open a panel of links.
- Plain links in a bar (an item with only a `NavigationMenuLink`).

For a menu of actions (not URLs), use [DropdownMenu](./DropdownMenu.md). It
renders `role="menu"` semantics. This component renders a `<nav>` of links.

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
} from "@servicenow/ui-react/NavigationMenu";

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

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `defaultValue` | `string` | No | - |  |
| `dir` | `"ltr" \| "rtl"` | No | - |  |
| `asChild` | `boolean` | No | - |  |
| `value` | `string` | No | - |  |
| `onValueChange` | `(value: string) => void` | No | - |  |
| `orientation` | `"horizontal" \| "vertical"` | No | - |  |
| `delayDuration` | `number` | No | - | The duration from when the pointer enters the trigger until the tooltip gets opened. |
| `skipDelayDuration` | `number` | No | - | How much time a user has to enter another trigger without incurring a delay again. |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `NavigationMenuList`

Accepts every prop of `NavigationMenuListProps` (from `@radix-ui/react-navigation-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `NavigationMenuItem`

Accepts every prop of `NavigationMenuItemProps` (from `@radix-ui/react-navigation-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `value` | `string` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `NavigationMenuTrigger`

Accepts every prop of `NavigationMenuTriggerProps` (from `@radix-ui/react-navigation-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `NavigationMenuLink`

Accepts every prop of `NavigationMenuLinkProps` (from `@radix-ui/react-navigation-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `onSelect` | `(event: Event) => void` | No | - |  |
| `asChild` | `boolean` | No | - |  |
| `active` | `boolean` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `NavigationMenuContent`

Accepts every prop of `NavigationMenuContentProps` (from `@radix-ui/react-navigation-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `forceMount` | `true` | No | - | Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries. |
| `onEscapeKeyDown` | `(event: KeyboardEvent) => void` | No | - | Event handler called when the escape key is down. Can be prevented. |
| `onPointerDownOutside` | `(event: PointerDownOutsideEvent) => void` | No | - | Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented. |
| `onFocusOutside` | `(event: FocusOutsideEvent) => void` | No | - | Event handler called when the focus moves outside of the `DismissableLayer`. Can be prevented. |
| `onInteractOutside` | `(event: FocusOutsideEvent \| PointerDownOutsideEvent) => void` | No | - | Event handler called when an interaction happens outside the `DismissableLayer`. Specifically, when a `pointerdown` event happens outside or focus moves outside of it. Can be prevented. |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.

### `NavigationMenuViewport`

Accepts every prop of `NavigationMenuViewportProps` (from `@radix-ui/react-navigation-menu`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | No | - |  |
| `forceMount` | `true` | No | - | Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries. |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NavigationMenu.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NavigationMenu.types.generated.md -->
_`NavigationMenu` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Anatomy

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NavigationMenu.anatomy.generated.md) -->
<!-- The below content is automatically added from ./generated/NavigationMenu.anatomy.generated.md -->
![NavigationMenu anatomy: NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink, NavigationMenuViewport](./anatomy/NavigationMenu.svg)

```text
<NavigationMenu>                  value, defaultValue, onValueChange
  <NavigationMenuList>            required
    <NavigationMenuItem>          value
      <NavigationMenuTrigger>     disabled, asChild · optional · names NavigationMenuContent (aria-labelledby)
        caret (rendered for you)
      <NavigationMenuContent>     forceMount · optional · controlled by NavigationMenuTrigger (aria-controls)
        <NavigationMenuLink />    active, asChild
  <NavigationMenuViewport />      forceMount · optional
```

| Part | Renders | Class | Props | Notes |
| --- | --- | --- | --- | --- |
| `NavigationMenu` | `<nav>` | `ds-nav-root` | `value`, `defaultValue`, `onValueChange` | Root. Owns which item is open. Renders `<nav aria-label="Main">`; pass your own `aria-label` when a page has more than one. Also takes `orientation`, `dir`, `delayDuration`, and `skipDelayDuration`. |
| `NavigationMenuList` | `<ul>` | `ds-nav-list` |  | Required. The row of items. Items render as `<li>` and need this `<ul>`, which also moves arrow-key focus between them. Radix wraps it in a `<div style="position: relative">`. |
| `NavigationMenuItem` | `<li>` | `ds-nav-item` | `value` | One item: a link, or a trigger plus content. Give it an explicit `value` when you control the menu. |
| `NavigationMenuTrigger` | `<button>` | `ds-nav-trigger` | `disabled`, `asChild` | Optional. Opens the item's panel. It does not navigate. Names `NavigationMenuContent` (`aria-labelledby`). |
| caret (built-in) | `<svg>` | `ds-nav-trigger__caret` |  | Chevron appended after the trigger's `children`. It rotates while the panel is open. |
| `NavigationMenuContent` | `<div>` | `ds-nav-content` | `forceMount` | Optional. The panel of links. Mounted only while open (or with `forceMount`). Write it inside its item, after the trigger. With a viewport, Radix renders it inside the viewport instead. Controlled by `NavigationMenuTrigger` (`aria-controls`). |
| `NavigationMenuLink` | `<a>` | `ds-nav-link` | `active`, `asChild` | A link, in a panel or directly in an item as a plain link. `active` marks the current page with `aria-current="page"`, and underlines it only on links in the bar. Use `asChild` with a router link. |
| `NavigationMenuViewport` | `<div>` | `ds-nav-viewport` | `forceMount` | Optional. Shared box where open panels render. Place it after the list. Add it yourself: the wrapper does not render one. Without it, each `NavigationMenuContent` renders inside its own `<li>`. |
<!-- MARKDOWN-AUTO-DOCS:END -->

Each part merges your `className` after its `ds-nav-*` class, forwards `ref`,
and spreads other props onto the element in the tree above.

## Controlled and uncontrolled

The open item is a string: the open item's `value`, or `""` when nothing is open.
Pass `value` and `onValueChange` to control it. Pass `defaultValue` to start with an
item open. Give each `NavigationMenuItem` an explicit `value` when you control the
menu. Without one, Radix generates an id that you can't predict.

```tsx
const [open, setOpen] = useState("");

<NavigationMenu value={open} onValueChange={setOpen}>
	<NavigationMenuList>
		<NavigationMenuItem value="incidents">{/* … */}</NavigationMenuItem>
	</NavigationMenuList>
</NavigationMenu>;
```

## The viewport

With a `NavigationMenuViewport` inside the root, every panel renders in that
single box. Panels can then animate between sizes as the pointer moves along the
bar. Place the viewport after the list. Without one, each `NavigationMenuContent`
renders inside its own `<li>`.

## Opening and closing

| Input | Result |
| --- | --- |
| Pointer enters a trigger | Opens the panel after `delayDuration` (default 200 ms). Moving between triggers within `skipDelayDuration` (default 300 ms) opens the next panel immediately. |
| Click on a trigger | Toggles that item's panel. |
| Click on a `NavigationMenuLink` | Closes the open panel, unless the event is `preventDefault`-ed in `onSelect` or `metaKey` is held. |
| Pointer leaves trigger and panel | Closes the panel after 150 ms. |
| `Escape` or a click outside | Closes the panel. |

## Marking the current page

Set `active` on the link for the current route. It adds `data-active` and
`aria-current="page"`:

```tsx
<NavigationMenuLink href="/incident_list.do" active={pathname === "/incident_list.do"}>
	All incidents
</NavigationMenuLink>
```

With a router, keep the Radix behavior by passing `asChild`:

```tsx
<NavigationMenuLink asChild>
	<Link to="/incidents">Incidents</Link>
</NavigationMenuLink>
```

## Accessibility

- The root renders `<nav aria-label="Main">`. If a page has more than one nav,
  pass a distinct `aria-label` to each (your prop overrides the default).
- Each trigger sets `aria-expanded`, and `aria-controls` while its panel is open.
  Each panel has `aria-labelledby` pointing at its trigger.
- Triggers and links in the bar form one focus group. Each stays a tab stop, and these keys also move between them:

| Key | Behavior |
| --- | --- |
| `ArrowRight` / `ArrowDown` | Focus the next trigger or link. Does not wrap. |
| `ArrowLeft` / `ArrowUp` | Focus the previous one. Does not wrap. |
| `Home` / `End` | Focus the first or last one. |
| `ArrowDown` on an open trigger | Move focus into its panel. |
| `Escape` | Close the panel. |

- A trigger is a `<button>`: it opens a panel and does not navigate. If a section
  is both a destination and a parent, put a link to the section itself first in
  its panel.
