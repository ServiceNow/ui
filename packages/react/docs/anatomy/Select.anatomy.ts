import type React from "react";
import type {
	Select,
	SelectContentProps,
	SelectItemProps,
	SelectTriggerProps,
	SelectValue,
} from "../../src/components/unstyled/Select";
import { defineAnatomy } from "./types";

type PropsOf<T extends React.ElementType> = keyof React.ComponentProps<T>;

const page = { x: 220, y: 28, w: 560, h: 368 };
const trigger = { x: 248, y: 52, w: 504, h: 64 };
const value = { x: 268, y: 80, w: 160, h: 12 };
const chevron = { x: 712, y: 76, w: 16, h: 16 };
const content = { x: 248, y: 128, w: 504, h: 244 };
const viewport = { x: 260, y: 140, w: 480, h: 220 };
const group = { x: 272, y: 152, w: 456, h: 132 };
const label = { x: 284, y: 160, w: 432, h: 36 };
const selected = { x: 284, y: 196, w: 432, h: 40 };
const indicator = { x: 690, y: 209, w: 14, h: 14 };
const separator = { x: 284, y: 296, w: 432, h: 2 };

export default defineAnatomy({
	component: "Select",
	entry: "@servicenow/ui-react/Select",
	size: { w: 1000, h: 430 },
	shapes: [
		{ kind: "page", box: page },
		{ kind: "button", box: trigger },
		{ kind: "bar", box: value, tone: "strong" },
		{ kind: "frame", box: chevron, dashed: true },
		{ kind: "chevron", box: chevron },
		{ kind: "panel", box: content },
		{ kind: "frame", box: viewport },
		{ kind: "frame", box: group },
		{ kind: "bar", box: { x: 300, y: 174, w: 96, h: 8 }, tone: "strong" },
		{ kind: "button", box: selected },
		{ kind: "bar", box: { x: 300, y: 212, w: 140, h: 8 } },
		{ kind: "frame", box: indicator, dashed: true },
		{ kind: "bar", box: { x: 300, y: 252, w: 112, h: 8 } },
		{ kind: "bar", box: separator },
		{ kind: "bar", box: { x: 300, y: 324, w: 150, h: 8 } },
	],
	parts: [
		{
			name: "Select",
			kind: "export",
			props: [
				"value",
				"defaultValue",
				"onValueChange",
				"open",
				"onOpenChange",
				"name",
				"required",
				"disabled",
			] satisfies PropsOf<typeof Select>[],
			note: "Root. Renders no element. In a form it renders a hidden `<select>` that carries the value.",
		},
		{
			name: "SelectTrigger",
			kind: "export",
			parent: "Select",
			element: "button",
			role: "combobox",
			className: "ds-select-trigger",
			props: ["size", "aria-invalid"] satisfies (keyof SelectTriggerProps)[],
			note: "The closed-state button. `className` and `ref` land on the button. It needs an accessible name from a `Field` label or `aria-label`.",
			box: trigger,
			label: "right",
			anchor: { x: trigger.x + trigger.w, y: 80 },
		},
		{
			name: "SelectValue",
			required: true,
			kind: "export",
			parent: "SelectTrigger",
			element: "span",
			props: ["placeholder"] satisfies PropsOf<typeof SelectValue>[],
			note: "Shows the selected item's text, or `placeholder` when nothing is selected. Without it, the trigger shows no text.",
			box: value,
			label: "left",
			anchor: { x: value.x, y: 86 },
		},
		{
			name: "chevron",
			kind: "built-in",
			parent: "SelectTrigger",
			element: "span",
			className: "ds-select-trigger__icon",
			note: "Down arrow that `SelectTrigger` renders after its children. Don't add your own.",
		},
		{
			name: "SelectContent",
			kind: "export",
			parent: "Select",
			element: "div",
			role: "listbox",
			className: "ds-select-content",
			props: ["position", "sideOffset"] satisfies (keyof SelectContentProps)[],
			note: "The open list. Portals to `<body>` and opens below the trigger. `position` defaults to `popper` and `sideOffset` to `4`. `className` and `ref` land on this `div`.",
			box: content,
			label: "right",
			anchor: { x: content.x + content.w, y: 128 },
		},
		{
			name: "viewport",
			kind: "built-in",
			parent: "SelectContent",
			element: "div",
			className: "ds-select-viewport",
			note: "Scrolls the items with a plain scrollbar after 10 rows.",
		},
		{
			name: "SelectGroup",
			kind: "export",
			parent: "SelectContent",
			optional: true,
			element: "div",
			role: "group",
			note: "Groups items under a `SelectLabel`.",
			box: group,
			label: "right",
			anchor: { x: group.x + group.w, y: 260 },
		},
		{
			name: "SelectLabel",
			kind: "export",
			parent: "SelectGroup",
			element: "div",
			className: "ds-select-label",
			note: "Names the group. A plain `div` with an `id`, not a heading, and not selectable.",
			box: label,
			label: "left",
			anchor: { x: label.x, y: 178 },
		},
		{
			name: "SelectItem",
			kind: "export",
			parent: "SelectGroup",
			element: "div",
			role: "option",
			className: "ds-select-item",
			props: ["value", "disabled"] satisfies (keyof SelectItemProps)[],
			note: 'One option. `value` is what `onValueChange` reports, and the children are the label shown in the list and in `SelectValue`. `value=""` throws. It can also sit directly in `SelectContent`.',
			box: selected,
			label: "left",
			anchor: { x: selected.x, y: 222 },
		},
		{
			name: "check indicator",
			kind: "built-in",
			parent: "SelectItem",
			element: "span",
			className: "ds-select-item__indicator",
			note: "A check at the trailing edge. It renders only on the selected item.",
		},
		{
			name: "SelectSeparator",
			kind: "export",
			parent: "SelectContent",
			optional: true,
			element: "div",
			className: "ds-select-separator",
			note: "A thin rule between items. Hidden from assistive technology (`aria-hidden`).",
			box: separator,
			label: "left",
			anchor: { x: separator.x, y: 297 },
		},
	],
	references: [
		{
			part: "SelectTrigger",
			attribute: "aria-controls",
			target: "SelectContent",
			phrase: "controlled by",
		},
		{
			part: "SelectGroup",
			attribute: "aria-labelledby",
			target: "SelectLabel",
			phrase: "names",
		},
	],
});
