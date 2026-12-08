import type React from "react";
import type {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuTrigger,
} from "../../src/components/unstyled/DropdownMenu";
import { defineAnatomy } from "./types";

type PropsOf<T extends React.ElementType> = keyof React.ComponentProps<T>;

const top = 92;
const trigger = { x: 264, y: 52, w: 96, h: 28 };
const page = { x: 240, y: 28, w: 520, h: 432 };
const panel = { x: 264, y: top, w: 240, h: 296 };
const item = { x: 272, y: top + 12, w: 224, h: 34 };
const shortcut = { x: 444, y: top + 22, w: 40, h: 14 };
const checkbox = { x: 272, y: top + 70, w: 224, h: 34 };
const indicator = { x: 280, y: top + 79, w: 16, h: 16 };
const label = { x: 272, y: top + 122, w: 224, h: 30 };
const radioGroup = { x: 272, y: top + 158, w: 224, h: 80 };
const radio = { x: 276, y: top + 162, w: 216, h: 34 };
const subTrigger = { x: 272, y: top + 254, w: 224, h: 34 };
const chevron = { x: 468, y: top + 263, w: 16, h: 16 };
const subContent = { x: 512, y: top + 246, w: 220, h: 84 };

const bar = (x: number, y: number, w: number) => ({
	kind: "bar" as const,
	box: { x, y, w, h: 8 },
});

export default defineAnatomy({
	component: "DropdownMenu",
	entry: "@servicenow/ui-react/DropdownMenu",
	size: { w: 1000, h: 500 },
	shapes: [
		{ kind: "page", box: page },
		{ kind: "button", box: trigger },
		{ ...bar(280, 62, 64), tone: "strong" },
		{ kind: "panel", box: panel },
		{ kind: "frame", box: item },
		bar(290, item.y + 13, 72),
		{ kind: "bar", box: shortcut },
		{ kind: "bar", box: { x: 280, y: top + 59, w: 208, h: 2 }, tone: "strong" },
		{ kind: "frame", box: checkbox },
		{ kind: "frame", box: indicator, dashed: true },
		bar(310, checkbox.y + 13, 96),
		{ kind: "bar", box: { x: 280, y: top + 114, w: 208, h: 2 } },
		{ kind: "frame", box: label },
		{ ...bar(290, label.y + 11, 80), tone: "strong" },
		{ kind: "frame", box: radioGroup, dashed: true },
		{ kind: "frame", box: radio },
		{
			kind: "bar",
			box: { x: 286, y: radio.y + 13, w: 8, h: 8 },
			tone: "strong",
		},
		bar(310, radio.y + 13, 88),
		bar(310, radio.y + 51, 104),
		{ kind: "bar", box: { x: 280, y: top + 246, w: 208, h: 2 } },
		{ kind: "frame", box: subTrigger },
		bar(290, subTrigger.y + 13, 80),
		{ kind: "frame", box: chevron, dashed: true },
		{ kind: "chevron", facing: "right", box: chevron },
		{ kind: "panel", box: subContent },
		bar(528, subContent.y + 21, 96),
		bar(528, subContent.y + 55, 120),
	],
	parts: [
		{
			name: "DropdownMenu",
			kind: "export",
			props: ["open", "defaultOpen", "onOpenChange", "modal"] satisfies PropsOf<
				typeof DropdownMenu
			>[],
			note: "Root. Renders no element. `modal` defaults to `true`.",
		},
		{
			name: "DropdownMenuTrigger",
			kind: "export",
			parent: "DropdownMenu",
			element: "button",
			props: ["asChild"] satisfies PropsOf<typeof DropdownMenuTrigger>[],
			note: 'The button. Sets `aria-haspopup="menu"`. Use `asChild` to keep your own.',
			box: trigger,
			label: "left",
		},
		{
			name: "DropdownMenuContent",
			kind: "export",
			parent: "DropdownMenu",
			element: "div",
			role: "menu",
			className: "ds-menu-content",
			props: ["side", "align", "sideOffset"] satisfies PropsOf<
				typeof DropdownMenuContent
			>[],
			note: "The surface. Portals to `<body>`. `side` and `align` place it, and `sideOffset` defaults to `6`.",
			box: panel,
			label: "right",
			anchor: { x: panel.x + panel.w, y: top + 8 },
		},
		{
			name: "DropdownMenuGroup",
			kind: "export",
			parent: "DropdownMenuContent",
			optional: true,
			element: "div",
			role: "group",
			note: "Optional wrapper for related items, with no visible heading.",
		},
		{
			name: "DropdownMenuItem",
			kind: "export",
			parent: "DropdownMenuGroup",
			element: "div",
			role: "menuitem",
			className: "ds-menu-item",
			props: ["variant", "onSelect", "disabled"] satisfies PropsOf<
				typeof DropdownMenuItem
			>[],
			note: 'A command row. `onSelect` runs when it is chosen. `variant="negative"` styles it as destructive and sets `data-variant="negative"`. `disabled` dims it and skips it. It can also sit directly in `DropdownMenuContent`.',
			box: item,
			label: "left",
		},
		{
			name: "shortcut",
			kind: "built-in",
			parent: "DropdownMenuItem",
			element: "span",
			className: "ds-menu-item__shortcut",
			props: ["shortcut"] satisfies PropsOf<typeof DropdownMenuItem>[],
			note: "Right-aligned keyboard hint. Display only. It doesn't bind the key.",
			box: shortcut,
			label: "right",
		},
		{
			name: "DropdownMenuSeparator",
			kind: "export",
			parent: "DropdownMenuContent",
			element: "div",
			role: "separator",
			className: "ds-menu-separator",
			note: "A rule between groups.",
			box: { x: 280, y: top + 59, w: 208, h: 2 },
			label: "left",
			anchor: { x: 280, y: top + 60 },
		},
		{
			name: "DropdownMenuCheckboxItem",
			kind: "export",
			parent: "DropdownMenuContent",
			element: "div",
			role: "menuitemcheckbox",
			className: "ds-menu-checkbox-item",
			props: ["checked", "onCheckedChange", "disabled"] satisfies PropsOf<
				typeof DropdownMenuCheckboxItem
			>[],
			note: "A row with a checkmark, for independent toggles.",
			box: checkbox,
			label: "right",
		},
		{
			name: "indicator",
			kind: "built-in",
			parent: "DropdownMenuCheckboxItem",
			element: "span",
			className: "ds-menu-item__indicator",
			props: ["checked"] satisfies PropsOf<typeof DropdownMenuCheckboxItem>[],
			note: 'The checkmark. Shows while `checked` is `true` or `"indeterminate"`. `DropdownMenuRadioItem` renders the same span with a dot.',
			box: indicator,
			label: "left",
		},
		{
			name: "DropdownMenuLabel",
			kind: "export",
			parent: "DropdownMenuContent",
			element: "div",
			className: "ds-menu-label",
			note: "A non-selectable heading.",
			box: label,
			label: "left",
		},
		{
			name: "DropdownMenuRadioGroup",
			kind: "export",
			parent: "DropdownMenuContent",
			element: "div",
			role: "group",
			props: ["value", "onValueChange"] satisfies PropsOf<
				typeof DropdownMenuRadioGroup
			>[],
			note: "One-of-many rows. Owns the selected `value`.",
			box: radioGroup,
			label: "left",
			anchor: { x: radioGroup.x, y: radioGroup.y + 40 },
		},
		{
			name: "DropdownMenuRadioItem",
			kind: "export",
			parent: "DropdownMenuRadioGroup",
			element: "div",
			role: "menuitemradio",
			className: "ds-menu-radio-item",
			props: ["value", "disabled"] satisfies PropsOf<
				typeof DropdownMenuRadioItem
			>[],
			note: "A row with a dot. It must sit inside `DropdownMenuRadioGroup`.",
			box: radio,
			label: "right",
		},
		{
			name: "DropdownMenuSub",
			kind: "export",
			parent: "DropdownMenuContent",
			props: ["open", "defaultOpen", "onOpenChange"] satisfies PropsOf<
				typeof DropdownMenuSub
			>[],
			note: "Wraps a submenu. Renders no element.",
		},
		{
			name: "DropdownMenuSubTrigger",
			kind: "export",
			parent: "DropdownMenuSub",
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
			parent: "DropdownMenuSubTrigger",
			element: "svg",
			className: "ds-menu-subtrigger__chevron",
			note: "Points toward the submenu.",
		},
		{
			name: "DropdownMenuSubContent",
			kind: "export",
			parent: "DropdownMenuSub",
			element: "div",
			role: "menu",
			className: "ds-menu-content",
			props: ["sideOffset"] satisfies PropsOf<typeof DropdownMenuSubContent>[],
			note: "The submenu surface. Portals to `<body>` and opens beside its trigger. `sideOffset` defaults to `6`.",
			box: subContent,
			label: "right",
		},
	],
	references: [
		{
			part: "DropdownMenuTrigger",
			attribute: "aria-controls",
			target: "DropdownMenuContent",
			phrase: "controlled by",
		},
		{
			part: "DropdownMenuContent",
			attribute: "aria-labelledby",
			target: "DropdownMenuTrigger",
			phrase: "names",
		},
		{
			part: "DropdownMenuSubTrigger",
			attribute: "aria-controls",
			target: "DropdownMenuSubContent",
			phrase: "controlled by",
		},
		{
			part: "DropdownMenuSubContent",
			attribute: "aria-labelledby",
			target: "DropdownMenuSubTrigger",
			phrase: "names",
		},
	],
});
