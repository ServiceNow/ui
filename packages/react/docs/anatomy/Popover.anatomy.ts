import type React from "react";
import type {
	Popover,
	PopoverAnchor,
	PopoverClose,
	PopoverContentProps,
	PopoverTrigger,
} from "../../src/components/unstyled/Popover";
import { defineAnatomy } from "./types";

type PropsOf<T extends React.ElementType> = keyof React.ComponentProps<T>;

const anchor = { x: 264, y: 52, w: 432, h: 44 };
const trigger = { x: 272, y: 58, w: 96, h: 32 };
const arrow = { x: 471, y: 103, w: 18, h: 9 };
const panel = { x: 264, y: 112, w: 320, h: 252 };
const header = { x: 264, y: 112, w: 320, h: 48 };
const close = { x: 544, y: 122, w: 28, h: 28 };
const footer = { x: 274, y: 308, w: 300, h: 48 };

export default defineAnatomy({
	component: "Popover",
	entry: "@servicenow/ui-react/Popover",
	size: { w: 1000, h: 420 },
	shapes: [
		{ kind: "page", box: { x: 240, y: 28, w: 480, h: 364 } },
		{ kind: "frame", box: anchor, dashed: true },
		{ kind: "button", box: trigger },
		{ kind: "bar", box: { x: 288, y: 70, w: 64, h: 8 }, tone: "strong" },
		{ kind: "panel", box: panel },
		{ kind: "frame", box: header },
		{ kind: "bar", box: { x: 280, y: 132, w: 110, h: 10 }, tone: "strong" },
		{ kind: "icon", box: close },
		{ kind: "bar", box: { x: 280, y: 184, w: 72, h: 10 }, tone: "strong" },
		{ kind: "button", box: { x: 280, y: 202, w: 288, h: 34 } },
		{ kind: "bar", box: { x: 280, y: 256, w: 240, h: 10 } },
		{ kind: "bar", box: { x: 280, y: 274, w: 196, h: 10 } },
		{ kind: "frame", box: footer },
		{ kind: "button", box: { x: 400, y: 316, w: 76, h: 32 } },
		{ kind: "button", box: { x: 488, y: 316, w: 80, h: 32 }, tone: "strong" },
		{ kind: "arrow", facing: "up", box: arrow },
	],
	parts: [
		{
			name: "Popover",
			kind: "export",
			props: ["open", "defaultOpen", "onOpenChange", "modal"] satisfies PropsOf<
				typeof Popover
			>[],
			note: "Root. Renders no element. `modal` defaults to `false`, so the page stays interactive.",
		},
		{
			name: "PopoverTrigger",
			kind: "export",
			parent: "Popover",
			element: "button",
			props: ["asChild"] satisfies PropsOf<typeof PopoverTrigger>[],
			note: 'The control that opens the popover. Use `asChild` to keep your own button. It sets `aria-haspopup="dialog"` and `aria-expanded`.',
			box: trigger,
			label: "left",
		},
		{
			name: "PopoverAnchor",
			kind: "export",
			parent: "Popover",
			optional: true,
			element: "div",
			props: ["asChild"] satisfies PropsOf<typeof PopoverAnchor>[],
			note: "Positions the panel against this element instead of the trigger. Use it to align the panel to a whole row.",
			box: anchor,
			label: "right",
			anchor: { x: anchor.x + anchor.w, y: 62 },
		},
		{
			name: "PopoverContent",
			kind: "export",
			parent: "Popover",
			element: "div",
			role: "dialog",
			className: "ds-popover-content",
			props: [
				"side",
				"align",
				"sideOffset",
				"hideArrow",
			] satisfies (keyof PopoverContentProps)[],
			note: "The panel. Portals to `<body>` and defaults `sideOffset` to `6`. Give it `aria-labelledby` when it holds more than one control. It is `max-width: 24rem`.",
			box: panel,
			label: "right",
			anchor: { x: panel.x + panel.w, y: 300 },
		},
		{
			name: "PopoverHeader",
			kind: "export",
			parent: "PopoverContent",
			optional: true,
			element: "div",
			className: "ds-popover-header",
			note: "Title row across the top, divided from the content below. It bleeds through the panel padding to the edge.",
			box: header,
			label: "left",
		},
		{
			name: "PopoverClose",
			kind: "export",
			parent: "PopoverContent",
			optional: true,
			element: "button",
			props: ["asChild"] satisfies PropsOf<typeof PopoverClose>[],
			note: "Closes the popover. Wrap your button with `asChild`. It works anywhere in `PopoverContent`; put it in `PopoverHeader` for a corner close button.",
			box: close,
			label: "right",
		},
		{
			name: "PopoverFooter",
			kind: "export",
			parent: "PopoverContent",
			optional: true,
			element: "div",
			className: "ds-popover-footer",
			note: "Row of actions across the bottom, right-aligned and wrapping, like `DialogFooter` and `CardFooter`. Put the primary action last.",
			box: footer,
			label: "left",
		},
	],
	references: [
		{
			part: "PopoverTrigger",
			attribute: "aria-controls",
			target: "PopoverContent",
			phrase: "controlled by",
		},
	],
});
