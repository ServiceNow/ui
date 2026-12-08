import type React from "react";
import type {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "../../src/components/unstyled/Tabs";
import { defineAnatomy } from "./types";

type PropsOf<T extends React.ElementType> = keyof React.ComponentProps<T>;

const tabs = { x: 340, y: 40, w: 320, h: 230 };
const list = { x: 356, y: 52, w: 288, h: 40 };
const trigger = { x: 364, y: 56, w: 92, h: 32 };
const content = { x: 356, y: 108, w: 288, h: 148 };

export default defineAnatomy({
	component: "Tabs",
	entry: "@servicenow/ui-react/Tabs",
	size: { w: 1000, h: 310 },
	shapes: [
		{ kind: "panel", box: tabs },
		{ kind: "frame", box: list },
		{ kind: "bar", box: { x: 380, y: 68, w: 60, h: 8 }, tone: "strong" },
		{ kind: "bar", box: { x: 364, y: 86, w: 92, h: 3 }, tone: "strong" },
		{ kind: "bar", box: { x: 484, y: 68, w: 76, h: 8 } },
		{ kind: "bar", box: { x: 588, y: 68, w: 40, h: 8 } },
		{ kind: "frame", box: content },
		{ kind: "bar", box: { x: 372, y: 126, w: 256, h: 10 } },
		{ kind: "bar", box: { x: 372, y: 146, w: 220, h: 10 } },
		{ kind: "bar", box: { x: 372, y: 166, w: 240, h: 10 } },
	],
	parts: [
		{
			name: "Tabs",
			kind: "export",
			element: "div",
			className: "ds-tabs",
			props: ["value", "defaultValue", "orientation"] satisfies PropsOf<
				typeof Tabs
			>[],
			note: 'Root. Holds the selected value. With neither `value` nor `defaultValue`, no panel shows. `orientation="vertical"` lays the list out at the side.',
			box: tabs,
			label: "left",
			anchor: { x: tabs.x, y: 52 },
		},
		{
			name: "TabsList",
			kind: "export",
			parent: "Tabs",
			required: true,
			element: "div",
			role: "tablist",
			className: "ds-tabs-list",
			props: ["size", "loop"] satisfies PropsOf<typeof TabsList>[],
			note: "Holds the triggers. `size` adds `ds-tabs-list--<size>` and sets the tab height: xs 24, sm 32, md 40 (default), lg 48 px. `loop={false}` stops arrow keys from wrapping.",
			box: list,
			label: "right",
			anchor: { x: list.x + list.w, y: 72 },
		},
		{
			name: "TabsTrigger",
			kind: "export",
			parent: "TabsList",
			required: true,
			element: "button",
			role: "tab",
			className: "ds-tabs-trigger",
			props: ["value", "disabled"] satisfies PropsOf<typeof TabsTrigger>[],
			note: "One per tab. Its `value` pairs it with the `TabsContent` that has the same `value`. A disabled tab gets `data-disabled`, and arrow keys skip it.",
			box: trigger,
			label: "left",
		},
		{
			name: "TabsContent",
			kind: "export",
			parent: "Tabs",
			required: true,
			element: "div",
			role: "tabpanel",
			className: "ds-tabs-content",
			props: ["value", "forceMount"] satisfies PropsOf<typeof TabsContent>[],
			note: "One per tab, matched to its trigger by `value`. An inactive panel keeps its empty `<div hidden>` and unmounts its children. `forceMount` keeps the children mounted and shows every panel, unless you pass `hidden`. The panel has `tabIndex={0}` and no focus style.",
			box: content,
			label: "right",
		},
	],
	references: [
		{
			part: "TabsTrigger",
			attribute: "aria-controls",
			target: "TabsContent",
			phrase: "controlled by",
		},
		{
			part: "TabsContent",
			attribute: "aria-labelledby",
			target: "TabsTrigger",
			phrase: "names",
		},
	],
});
