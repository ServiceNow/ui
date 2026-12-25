import type React from "react";
import type { AppShellNavItem } from "../../src/components/unstyled/AppShell";
import { defineAnatomy } from "./types";

type PropsOf<T extends React.ElementType> = keyof React.ComponentProps<T>;

const shell = { x: 300, y: 30, w: 440, h: 340 };
const sidebar = { x: 312, y: 42, w: 160, h: 316 };
const title = { x: 328, y: 64, w: 100, h: 16 };
const nav = { x: 320, y: 100, w: 144, h: 132 };
const navItem = { x: 328, y: 108, w: 128, h: 32 };
const topBar = { x: 484, y: 42, w: 244, h: 52 };
const menuButton = { x: 496, y: 54, w: 28, h: 28 };
const content = { x: 484, y: 106, w: 244, h: 252 };

export default defineAnatomy({
	component: "AppShell",
	entry: "@servicenow/ui-react/AppShell",
	size: { w: 1040, h: 400 },
	shapes: [
		{ kind: "panel", box: shell },
		{ kind: "frame", box: sidebar },
		{ kind: "bar", box: title, tone: "strong" },
		{ kind: "frame", box: nav },
		{ kind: "button", box: navItem, tone: "strong" },
		{ kind: "button", box: { x: 328, y: 148, w: 128, h: 32 } },
		{ kind: "button", box: { x: 328, y: 188, w: 128, h: 32 } },
		{ kind: "frame", box: topBar },
		{ kind: "bar", box: { x: 500, y: 60, w: 20, h: 3 }, tone: "strong" },
		{ kind: "bar", box: { x: 500, y: 67, w: 20, h: 3 }, tone: "strong" },
		{ kind: "bar", box: { x: 500, y: 74, w: 20, h: 3 }, tone: "strong" },
		{ kind: "bar", box: { x: 540, y: 63, w: 110, h: 10 } },
		{ kind: "frame", box: content },
		{ kind: "bar", box: { x: 504, y: 128, w: 130, h: 16 }, tone: "strong" },
		{ kind: "bar", box: { x: 504, y: 162, w: 200, h: 10 } },
		{ kind: "bar", box: { x: 504, y: 182, w: 172, h: 10 } },
	],
	parts: [
		{
			name: "AppShell",
			kind: "export",
			element: "div",
			className: "ds-app-shell",
			note: "The outer container. It fills the height of its parent, and its own width selects the wide or narrow layout.",
			box: shell,
			label: "left",
			anchor: { x: shell.x, y: 340 },
		},
		{
			name: "AppShellSidebar",
			kind: "export",
			parent: "AppShell",
			element: "div",
			className: "ds-app-shell__sidebar",
			note: "The first column. In the narrow layout it is hidden until the menu button opens it over the content.",
			box: sidebar,
			label: "left",
			anchor: { x: sidebar.x, y: 270 },
		},
		{
			name: "AppShellTitle",
			kind: "export",
			parent: "AppShellSidebar",
			optional: true,
			element: "div",
			className: "ds-app-shell__title",
			note: "The app name. It is not a heading.",
			box: title,
			label: "left",
		},
		{
			name: "AppShellNav",
			kind: "export",
			parent: "AppShellSidebar",
			element: "nav",
			className: "ds-app-shell__nav",
			note: "Holds a `<ul>` of nav items. Name it with `aria-label`.",
			box: nav,
			label: "left",
			anchor: { x: nav.x, y: 208 },
		},
		{
			name: "AppShellNavItem",
			kind: "export",
			parent: "AppShellNav",
			element: "a",
			className: "ds-app-shell__nav-link",
			props: ["active", "icon"] satisfies PropsOf<typeof AppShellNavItem>[],
			note: 'A link inside its own `<li>`. `active` sets `aria-current="page"` and the selected style. `icon` renders before the label and is hidden from assistive technology.',
			box: navItem,
			label: "left",
			anchor: { x: navItem.x, y: 130 },
		},
		{
			name: "AppShellTopBar",
			kind: "export",
			parent: "AppShell",
			element: "header",
			className: "ds-app-shell__top-bar",
			note: "A flex row above the content.",
			box: topBar,
			label: "right",
		},
		{
			name: "AppShellMenuButton",
			kind: "export",
			parent: "AppShellTopBar",
			element: "button",
			className: "ds-app-shell__menu-button",
			note: "Shows only in the narrow layout. It opens and closes the sidebar.",
			box: menuButton,
			label: "right",
			anchor: { x: menuButton.x + menuButton.w, y: menuButton.y + 24 },
		},
		{
			name: "AppShellContent",
			kind: "export",
			parent: "AppShell",
			element: "main",
			className: "ds-app-shell__content",
			note: "The current page. It scrolls on its own when the page is longer than the shell.",
			box: content,
			label: "right",
		},
	],
	references: [
		{
			part: "AppShellMenuButton",
			attribute: "aria-controls",
			target: "AppShellSidebar",
			phrase: "controlled by",
		},
	],
});
