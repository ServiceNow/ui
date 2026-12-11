import type React from "react";
import type {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuItem,
	ContextMenuRadioGroup,
	ContextMenuRadioItem,
	ContextMenuSub,
	ContextMenuTrigger,
} from "../../src/components/unstyled/ContextMenu";
import { defineAnatomy } from "./types";

type PropsOf<T extends React.ElementType> = keyof React.ComponentProps<T>;

const top = 120;
const region = { x: 304, y: 48, w: 468, h: 240 };
const page = { x: 280, y: 28, w: 556, h: 448 };
const panel = { x: 340, y: top, w: 240, h: 296 };
const item = { x: 348, y: top + 12, w: 224, h: 34 };
const shortcut = { x: 520, y: top + 22, w: 40, h: 14 };
const checkbox = { x: 348, y: top + 70, w: 224, h: 34 };
const indicator = { x: 356, y: top + 79, w: 16, h: 16 };
const label = { x: 348, y: top + 122, w: 224, h: 30 };
const radioGroup = { x: 348, y: top + 158, w: 224, h: 80 };
const radio = { x: 352, y: top + 162, w: 216, h: 34 };
const subTrigger = { x: 348, y: top + 254, w: 224, h: 34 };
const chevron = { x: 544, y: top + 263, w: 16, h: 16 };
const subContent = { x: 588, y: top + 246, w: 220, h: 84 };

const bar = (x: number, y: number, w: number) => ({
	kind: "bar" as const,
	box: { x, y, w, h: 8 },
});

export default defineAnatomy({
	component: "ContextMenu",
	entry: "@servicenow/ui-react/ContextMenu",
	size: { w: 1080, h: 500 },
	shapes: [
		{ kind: "page", box: page },
		{ kind: "frame", box: region, dashed: true },
		{ ...bar(320, 62, 120), tone: "strong" },
		bar(320, 80, 176),
		bar(620, 62, 120),
		bar(620, 80, 96),
		bar(620, 98, 132),
		{ kind: "panel", box: panel },
		{ kind: "frame", box: item },
		bar(366, item.y + 13, 72),
		{ kind: "bar", box: shortcut },
		{ kind: "bar", box: { x: 356, y: top + 59, w: 208, h: 2 }, tone: "strong" },
		{ kind: "frame", box: checkbox },
		{ kind: "frame", box: indicator, dashed: true },
		bar(386, checkbox.y + 13, 96),
		{ kind: "bar", box: { x: 356, y: top + 114, w: 208, h: 2 } },
		{ kind: "frame", box: label },
		{ ...bar(366, label.y + 11, 80), tone: "strong" },
		{ kind: "frame", box: radioGroup, dashed: true },
		{ kind: "frame", box: radio },
		{
			kind: "bar",
			box: { x: 362, y: radio.y + 13, w: 8, h: 8 },
			tone: "strong",
		},
		bar(386, radio.y + 13, 88),
		bar(386, radio.y + 51, 104),
		{ kind: "bar", box: { x: 356, y: top + 246, w: 208, h: 2 } },
		{ kind: "frame", box: subTrigger },
		bar(366, subTrigger.y + 13, 80),
		{ kind: "frame", box: chevron, dashed: true },
		{ kind: "chevron", facing: "right", box: chevron },
		{ kind: "panel", box: subContent },
		bar(604, subContent.y + 21, 96),
		bar(604, subContent.y + 55, 120),
	],
	parts: [
		{
			name: "ContextMenu",
			kind: "export",
			props: ["open", "onOpenChange", "modal"] satisfies PropsOf<
				typeof ContextMenu
			>[],
			note: "Root. Renders no element. `modal` defaults to `true`. It has no `defaultOpen`.",
		},
		{
			name: "ContextMenuTrigger",
			kind: "export",
			parent: "ContextMenu",
			element: "span",
			props: ["asChild", "disabled"] satisfies PropsOf<
				typeof ContextMenuTrigger
			>[],
			note: "The region that responds to right-click and long press. Use `asChild` to keep your own element. While `disabled`, the browser's own menu shows.",
			box: region,
			label: "left",
			anchor: { x: region.x, y: region.y + 24 },
		},
		{
			name: "ContextMenuContent",
			kind: "export",
			parent: "ContextMenu",
			element: "div",
			role: "menu",
			className: "ds-menu-content",
			note: 'The surface. Portals to `<body>`. Radix places it at the pointer with `side="right"`, `sideOffset={2}` and `align="start"`. The props type omits all three.',
			box: panel,
			label: "right",
			anchor: { x: panel.x + panel.w, y: top + 5 },
		},
		{
			name: "ContextMenuGroup",
			kind: "export",
			parent: "ContextMenuContent",
			optional: true,
			element: "div",
			role: "group",
			note: "Optional wrapper for related items, with no visible heading.",
		},
		{
			name: "ContextMenuItem",
			kind: "export",
			parent: "ContextMenuGroup",
			element: "div",
			role: "menuitem",
			className: "ds-menu-item",
			props: ["variant", "onSelect", "disabled"] satisfies PropsOf<
				typeof ContextMenuItem
			>[],
			note: 'A command row. `onSelect` runs when it is chosen. `variant="negative"` styles it as destructive and sets `data-variant="negative"`. `disabled` dims it and skips it. It can also sit directly in `ContextMenuContent`.',
			box: item,
			label: "left",
		},
		{
			name: "shortcut",
			kind: "built-in",
			parent: "ContextMenuItem",
			element: "span",
			className: "ds-menu-item__shortcut",
			props: ["shortcut"] satisfies PropsOf<typeof ContextMenuItem>[],
			note: "Right-aligned keyboard hint. Display only. It doesn't bind the key.",
			box: shortcut,
			label: "right",
		},
		{
			name: "ContextMenuSeparator",
			kind: "export",
			parent: "ContextMenuContent",
			element: "div",
			role: "separator",
			className: "ds-menu-separator",
			note: "A rule between groups.",
			box: { x: 356, y: top + 59, w: 208, h: 2 },
			label: "left",
			anchor: { x: 356, y: top + 60 },
		},
		{
			name: "ContextMenuCheckboxItem",
			kind: "export",
			parent: "ContextMenuContent",
			element: "div",
			role: "menuitemcheckbox",
			className: "ds-menu-checkbox-item",
			props: ["checked", "onCheckedChange", "disabled"] satisfies PropsOf<
				typeof ContextMenuCheckboxItem
			>[],
			note: "A row with a checkmark, for independent toggles.",
			box: checkbox,
			label: "right",
		},
		{
			name: "indicator",
			kind: "built-in",
			parent: "ContextMenuCheckboxItem",
			element: "span",
			className: "ds-menu-item__indicator",
			props: ["checked"] satisfies PropsOf<typeof ContextMenuCheckboxItem>[],
			note: 'The checkmark. Shows while `checked` is `true` or `"indeterminate"`. `ContextMenuRadioItem` renders the same span with a dot.',
			box: indicator,
			label: "left",
		},
		{
			name: "ContextMenuLabel",
			kind: "export",
			parent: "ContextMenuContent",
			element: "div",
			className: "ds-menu-label",
			note: "A non-selectable heading.",
			box: label,
			label: "left",
		},
		{
			name: "ContextMenuRadioGroup",
			kind: "export",
			parent: "ContextMenuContent",
			element: "div",
			role: "group",
			props: ["value", "onValueChange"] satisfies PropsOf<
				typeof ContextMenuRadioGroup
			>[],
			note: "One-of-many rows. Owns the selected `value`.",
			box: radioGroup,
			label: "left",
			anchor: { x: radioGroup.x, y: radioGroup.y + 40 },
		},
		{
			name: "ContextMenuRadioItem",
			kind: "export",
			parent: "ContextMenuRadioGroup",
			element: "div",
			role: "menuitemradio",
			className: "ds-menu-radio-item",
			props: ["value", "disabled"] satisfies PropsOf<
				typeof ContextMenuRadioItem
			>[],
			note: "A row with a dot. It must sit inside `ContextMenuRadioGroup`.",
			box: radio,
			label: "right",
		},
		{
			name: "ContextMenuSub",
			kind: "export",
			parent: "ContextMenuContent",
			props: ["open", "defaultOpen", "onOpenChange"] satisfies PropsOf<
				typeof ContextMenuSub
			>[],
			note: "Wraps a submenu. Renders no element.",
		},
		{
			name: "ContextMenuSubTrigger",
			kind: "export",
			parent: "ContextMenuSub",
			element: "div",
			role: "menuitem",
			className: "ds-menu-subtrigger",
			note: "The row that opens the submenu.",
			box: subTrigger,
			label: "left",
		},
		{
			name: "chevron",
			kind: "built-in",
			parent: "ContextMenuSubTrigger",
			element: "svg",
			className: "ds-menu-subtrigger__chevron",
			note: "Points toward the submenu.",
		},
		{
			name: "ContextMenuSubContent",
			kind: "export",
			parent: "ContextMenuSub",
			element: "div",
			role: "menu",
			className: "ds-menu-content",
			note: "The submenu surface. Portals to `<body>` and opens beside its trigger.",
			box: subContent,
			label: "right",
		},
	],
	references: [
		{
			part: "ContextMenuSubTrigger",
			attribute: "aria-controls",
			target: "ContextMenuSubContent",
			phrase: "controlled by",
		},
		{
			part: "ContextMenuSubContent",
			attribute: "aria-labelledby",
			target: "ContextMenuSubTrigger",
			phrase: "names",
		},
	],
});
