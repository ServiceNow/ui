import type React from "react";
import type {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuTrigger,
	NavigationMenuViewport,
} from "../../src/components/unstyled/NavigationMenu";
import { defineAnatomy } from "./types";

type PropsOf<T extends React.ElementType> = keyof React.ComponentProps<T>;

const page = { x: 310, y: 28, w: 400, h: 320 };
const nav = { x: 324, y: 44, w: 372, h: 64 };
const list = { x: 330, y: 50, w: 360, h: 52 };
const plainItem = { x: 338, y: 56, w: 100, h: 40 };
const plainLink = { x: 342, y: 60, w: 92, h: 32 };
const item = { x: 448, y: 56, w: 140, h: 40 };
const trigger = { x: 452, y: 60, w: 132, h: 32 };
const caret = { x: 560, y: 68, w: 16, h: 16 };
const viewport = { x: 324, y: 120, w: 260, h: 190 };
const content = { x: 332, y: 128, w: 244, h: 174 };
const link = { x: 344, y: 140, w: 220, h: 34 };

export default defineAnatomy({
	component: "NavigationMenu",
	entry: "@servicenow/ui-react/NavigationMenu",
	size: { w: 1000, h: 376 },
	shapes: [
		{ kind: "page", box: page },
		{ kind: "frame", box: nav },
		{ kind: "frame", box: list },
		{ kind: "frame", box: plainItem },
		{ kind: "button", box: plainLink },
		{ kind: "bar", box: { x: 356, y: 72, w: 64, h: 8 } },
		{ kind: "frame", box: item },
		{ kind: "button", box: trigger, tone: "strong" },
		{ kind: "bar", box: { x: 466, y: 72, w: 64, h: 8 }, tone: "strong" },
		{ kind: "frame", box: caret, dashed: true },
		{ kind: "chevron", box: caret },
		{ kind: "frame", box: viewport, dashed: true },
		{ kind: "panel", box: content },
		{ kind: "button", box: link },
		{ kind: "bar", box: { x: 358, y: 153, w: 100, h: 8 }, tone: "strong" },
		{ kind: "button", box: { x: 344, y: 182, w: 220, h: 34 } },
		{ kind: "bar", box: { x: 358, y: 195, w: 120, h: 8 } },
		{ kind: "bar", box: { x: 344, y: 238, w: 170, h: 10 }, tone: "muted" },
		{ kind: "bar", box: { x: 344, y: 258, w: 130, h: 10 }, tone: "muted" },
	],
	parts: [
		{
			name: "NavigationMenu",
			kind: "export",
			element: "nav",
			className: "ds-nav-root",
			props: ["value", "defaultValue", "onValueChange"] satisfies PropsOf<
				typeof NavigationMenu
			>[],
			note: 'Root. Owns which item is open. Renders `<nav aria-label="Main">`; pass your own `aria-label` when a page has more than one. Also takes `orientation`, `dir`, `delayDuration`, and `skipDelayDuration`.',
			box: nav,
			label: "left",
			anchor: { x: nav.x, y: 56 },
		},
		{
			name: "NavigationMenuList",
			kind: "export",
			parent: "NavigationMenu",
			required: true,
			element: "ul",
			className: "ds-nav-list",
			note: 'The row of items. Items render as `<li>` and need this `<ul>`, which also moves arrow-key focus between them. Radix wraps it in a `<div style="position: relative">`.',
			box: list,
			label: "right",
			anchor: { x: list.x + list.w, y: 54 },
		},
		{
			name: "NavigationMenuItem",
			kind: "export",
			parent: "NavigationMenuList",
			element: "li",
			className: "ds-nav-item",
			props: ["value"] satisfies PropsOf<typeof NavigationMenuItem>[],
			note: "One item: a link, or a trigger plus content. Give it an explicit `value` when you control the menu.",
			box: item,
			label: "left",
			anchor: { x: item.x, y: item.y + item.h },
		},
		{
			name: "NavigationMenuTrigger",
			kind: "export",
			parent: "NavigationMenuItem",
			optional: true,
			element: "button",
			className: "ds-nav-trigger",
			props: ["disabled", "asChild"] satisfies PropsOf<
				typeof NavigationMenuTrigger
			>[],
			note: "Opens the item's panel. It does not navigate.",
			box: trigger,
			label: "right",
			anchor: { x: trigger.x + trigger.w, y: 88 },
		},
		{
			name: "caret",
			kind: "built-in",
			parent: "NavigationMenuTrigger",
			element: "svg",
			className: "ds-nav-trigger__caret",
			note: "Chevron appended after the trigger's `children`. It rotates while the panel is open.",
		},
		{
			name: "NavigationMenuViewport",
			kind: "export",
			parent: "NavigationMenu",
			optional: true,
			element: "div",
			className: "ds-nav-viewport",
			props: ["forceMount"] satisfies PropsOf<typeof NavigationMenuViewport>[],
			note: "Shared box where open panels render. Place it after the list. Add it yourself: the wrapper does not render one. Without it, each `NavigationMenuContent` renders inside its own `<li>`.",
			box: viewport,
			label: "right",
			anchor: { x: viewport.x + viewport.w, y: 280 },
		},
		{
			name: "NavigationMenuContent",
			kind: "export",
			parent: "NavigationMenuItem",
			renderedIn: "NavigationMenuViewport",
			optional: true,
			element: "div",
			className: "ds-nav-content",
			props: ["forceMount"] satisfies PropsOf<typeof NavigationMenuContent>[],
			note: "The panel of links. Mounted only while open (or with `forceMount`). Write it inside its item, after the trigger. With a viewport, Radix renders it inside the viewport instead.",
			box: content,
			label: "left",
			anchor: { x: content.x, y: 240 },
		},
		{
			name: "NavigationMenuLink",
			kind: "export",
			parent: "NavigationMenuContent",
			element: "a",
			className: "ds-nav-link",
			props: ["active", "asChild"] satisfies PropsOf<
				typeof NavigationMenuLink
			>[],
			note: 'A link, in a panel or directly in an item as a plain link. `active` marks the current page with `aria-current="page"`, and underlines it only on links in the bar. Use `asChild` with a router link.',
			box: link,
			label: "left",
			anchor: { x: link.x, y: 157 },
		},
	],
	references: [
		{
			part: "NavigationMenuTrigger",
			attribute: "aria-controls",
			target: "NavigationMenuContent",
			phrase: "controlled by",
		},
		{
			part: "NavigationMenuContent",
			attribute: "aria-labelledby",
			target: "NavigationMenuTrigger",
			phrase: "names",
		},
	],
});
