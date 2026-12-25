# AppShell

An app layout with a side navigation, a top bar, and a content area. When the
shell is narrower than 768px, the sidebar collapses behind a menu button.

## When to use

- For the frame of a full-page app: the app title and the main pages in a
  sidebar, page-level controls in a top bar, and the current page beside them.

For a horizontal bar of links with panels, use
[NavigationMenu](./NavigationMenu.md).

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/AppShell.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/AppShell.example.tsx -->
```tsx
import {
	AppShell,
	AppShellContent,
	AppShellMenuButton,
	AppShellNav,
	AppShellNavItem,
	AppShellSidebar,
	AppShellTitle,
	AppShellTopBar,
} from "@servicenow/ui-react/AppShell";
import { Avatar } from "@servicenow/ui-react/Avatar";
import { Heading } from "@servicenow/ui-react/Heading";
import { CalendarIcon, GearIcon, HomeIcon } from "@servicenow/ui-react/icons";
import { useState } from "react";

const pages = [
	{ id: "home", label: "Home", icon: <HomeIcon /> },
	{ id: "bookings", label: "My bookings", icon: <CalendarIcon /> },
	{ id: "admin", label: "Administration", icon: <GearIcon /> },
];

export default function Example() {
	const [current, setCurrent] = useState("home");
	const currentPage = pages.find((page) => page.id === current);

	return (
		<div style={{ height: 400, border: "1px solid var(--ds-border-subtle)" }}>
			<AppShell>
				<AppShellSidebar>
					<AppShellTitle>Hot desking</AppShellTitle>
					<AppShellNav aria-label="Main">
						{pages.map((page) => (
							<AppShellNavItem
								key={page.id}
								href={`#${page.id}`}
								icon={page.icon}
								active={page.id === current}
								onClick={(event) => {
									event.preventDefault();
									setCurrent(page.id);
								}}
							>
								{page.label}
							</AppShellNavItem>
						))}
					</AppShellNav>
				</AppShellSidebar>
				<AppShellTopBar>
					<AppShellMenuButton />
					<span>Building 4</span>
					<Avatar
						fallback="AT"
						size="sm"
						style={{ marginInlineStart: "auto" }}
					/>
				</AppShellTopBar>
				<AppShellContent>
					<Heading level={1}>{currentPage?.label}</Heading>
					<p>The content of the {currentPage?.label} page.</p>
				</AppShellContent>
			</AppShell>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Anatomy

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/AppShell.anatomy.generated.md) -->
<!-- The below content is automatically added from ./generated/AppShell.anatomy.generated.md -->
![AppShell anatomy: AppShell, AppShellSidebar, AppShellTitle, AppShellNav, AppShellNavItem, AppShellTopBar, AppShellMenuButton, AppShellContent](./anatomy/AppShell.svg)

```text
<AppShell>
  <AppShellSidebar>      controlled by AppShellMenuButton (aria-controls)
    <AppShellTitle />    optional
    <AppShellNav>
      <AppShellNavItem />
  <AppShellTopBar>
    <AppShellMenuButton />
  <AppShellContent />
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/AppShell.props.generated.md) -->
<!-- The below content is automatically added from ./generated/AppShell.props.generated.md -->
### `AppShell`

Renders `<div>` with the class `ds-app-shell`. The outer container. It fills the height of its parent, and its own width selects the wide or narrow layout.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `AppShellSidebar`

Renders `<div>` with the class `ds-app-shell__sidebar`. The first column. In the narrow layout it is hidden until the menu button opens it over the content. Controlled by `AppShellMenuButton` (`aria-controls`).

Accepts every prop of `Omit<React.HTMLAttributes<HTMLDivElement>, 'id'>` (from `typescript`).

### `AppShellTitle`

Renders `<div>` with the class `ds-app-shell__title`. Optional. The app name. It is not a heading.

Accepts every prop of `React.HTMLAttributes<HTMLDivElement>` (from `@types/react`).

### `AppShellNav`

Renders `<nav>` with the class `ds-app-shell__nav`. Holds a `<ul>` of nav items. Name it with `aria-label`.

Accepts every prop of `React.HTMLAttributes<HTMLElement>` (from `@types/react`).

### `AppShellNavItem`

Renders `<a>` with the class `ds-app-shell__nav-link`. A link inside its own `<li>`. `active` sets `aria-current="page"` and the selected style. `icon` renders before the label and is hidden from assistive technology.

Also accepts every prop of `React.AnchorHTMLAttributes<HTMLAnchorElement>` (from `@types/react`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `active` | `boolean` | No | - | Mark the item as the current page; it renders `aria-current="page"`. |
| `icon` | `React.ReactNode` | No | - | Decorative icon before the label. |

### `AppShellTopBar`

Renders `<header>` with the class `ds-app-shell__top-bar`. A flex row above the content.

Accepts every prop of `React.HTMLAttributes<HTMLElement>` (from `@types/react`).

### `AppShellMenuButton`

Renders `<button>` with the class `ds-app-shell__menu-button`. Shows only in the narrow layout. It opens and closes the sidebar.

Accepts every prop of `Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type' \| 'onClick'>` (from `typescript`).

### `AppShellContent`

Renders `<main>` with the class `ds-app-shell__content`. The current page. It scrolls on its own when the page is longer than the shell.

Accepts every prop of `React.HTMLAttributes<HTMLElement>` (from `@types/react`).
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/AppShell.types.generated.md) -->
<!-- The below content is automatically added from ./generated/AppShell.types.generated.md -->
_`AppShell` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Layout

`AppShell` fills the height of its parent. Give the parent a height, for
example `height: 100vh`.

The shell is a grid. `AppShellSidebar` fills the first column. `AppShellTopBar`
and `AppShellContent` share the second column. When the page is longer than the
shell, `AppShellContent` scrolls and the top bar stays in place.

The default sidebar width is 15rem. To change it, set the
`--ds-app-shell-sidebar-width` custom property on the shell.

## Narrow layout

The shell is a size container. Its own width, not the viewport width, sets the
layout. When the shell is narrower than 48rem (768px):

1. The shell hides the sidebar and shows `AppShellMenuButton`.
2. The menu button opens the sidebar over the content and moves focus into the
   sidebar.
3. The sidebar closes when the user selects a nav item, presses Escape, or
   clicks the shaded area. Focus then returns to the menu button. If your
   `onClick` moves focus out of the sidebar, focus stays there.

At 768px and wider, the shell hides the menu button and always shows the
sidebar.

If a layout change hides the control that has focus, the shell moves focus
to a visible control. Focus in the sidebar
moves to the menu button. Focus on the menu button moves to the sidebar.

## Current page

Set `active` on the item for the current page. The item gets
`aria-current="page"` and the selected style. The shell does not read the URL:
you decide which item is active.

`AppShellNavItem` renders `<a>`. To use client-side routing, call
`event.preventDefault()` in `onClick` and navigate with your router.

## Accessibility

- `AppShellNav` renders `<nav>`. Give it a name with `aria-label`, such as
  "Main".
- `AppShellTopBar` renders `<header>` and `AppShellContent` renders `<main>`.
  Use one shell on each page.
- `AppShellMenuButton` has `aria-expanded` and `aria-controls`. Its default name
  is "Menu". To rename it, pass `aria-label`.
- The shell sets the `id` of `AppShellSidebar` for `aria-controls`.
  `AppShellSidebar` takes no `id` prop.
- In the narrow layout, the open sidebar does not trap focus.
