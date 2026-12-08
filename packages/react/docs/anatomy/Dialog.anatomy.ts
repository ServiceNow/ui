import type React from "react";
import type {
	Dialog,
	DialogClose,
	DialogContentProps,
	DialogTrigger,
} from "../../src/components/unstyled/Dialog";
import { defineAnatomy } from "./types";

type PropsOf<T extends React.ElementType> = keyof React.ComponentProps<T>;

const trigger = { x: 264, y: 52, w: 96, h: 28 };
const page = { x: 240, y: 28, w: 480, h: 544 };
const panel = { x: 300, y: 104, w: 360, h: 404 };
const close = { x: 620, y: 116, w: 28, h: 28 };
const header = { x: 316, y: 120, w: 292, h: 80 };
const title = { x: 332, y: 136, w: 150, h: 14 };
const description = { x: 332, y: 162, w: 240, h: 26 };
const body = { x: 316, y: 212, w: 328, h: 214 };
const footer = { x: 316, y: 438, w: 328, h: 56 };
const cancel = { x: 452, y: 450, w: 84, h: 32 };

export default defineAnatomy({
	component: "Dialog",
	entry: "@servicenow/ui-react/Dialog",
	size: { w: 1000, h: 600 },
	shapes: [
		{ kind: "page", box: page },
		{ kind: "button", box: trigger },
		{ kind: "bar", box: { x: 280, y: 62, w: 64, h: 8 }, tone: "strong" },
		{ kind: "overlay", box: page, dashed: true },
		{ kind: "panel", box: panel },
		{ kind: "icon", box: close, dashed: true },
		{ kind: "frame", box: header },
		{ kind: "bar", box: title, tone: "strong" },
		{ kind: "bar", box: { x: 332, y: 162, w: 240, h: 10 } },
		{ kind: "bar", box: { x: 332, y: 178, w: 176, h: 10 } },
		{ kind: "frame", box: body },
		{ kind: "bar", box: { x: 332, y: 230, w: 72, h: 10 }, tone: "strong" },
		{ kind: "button", box: { x: 332, y: 248, w: 296, h: 34 } },
		{ kind: "bar", box: { x: 332, y: 300, w: 268, h: 10 } },
		{ kind: "bar", box: { x: 332, y: 318, w: 236, h: 10 } },
		{ kind: "bar", box: { x: 332, y: 336, w: 252, h: 10 } },
		{ kind: "bar", box: { x: 332, y: 354, w: 180, h: 10 } },
		{ kind: "frame", box: footer },
		{ kind: "button", box: cancel },
		{ kind: "bar", box: { x: 470, y: 462, w: 48, h: 8 } },
		{ kind: "button", box: { x: 546, y: 450, w: 84, h: 32 }, tone: "strong" },
	],
	parts: [
		{
			name: "Dialog",
			kind: "export",
			props: ["open", "defaultOpen", "onOpenChange", "modal"] satisfies PropsOf<
				typeof Dialog
			>[],
			note: "Root. Renders no element. `modal` defaults to `true`.",
		},
		{
			name: "DialogTrigger",
			kind: "export",
			parent: "Dialog",
			optional: true,
			element: "button",
			props: ["asChild"] satisfies PropsOf<typeof DialogTrigger>[],
			note: "Opens the dialog. Leave it out when you control `open`. Use `asChild` to keep your own button.",
			box: trigger,
			label: "left",
		},
		{
			name: "DialogContent",
			kind: "export",
			parent: "Dialog",
			element: "div",
			role: "dialog",
			className: "ds-dialog-content",
			props: [
				"size",
				"placement",
				"hideCloseButton",
			] satisfies (keyof DialogContentProps)[],
			note: 'The panel. Portals to `<body>`. `size` sets the width; `placement="end"` docks it as a full-height side sheet.',
			box: panel,
			label: "right",
		},
		{
			name: "overlay",
			kind: "built-in",
			parent: "DialogContent",
			beside: true,
			element: "div",
			className: "ds-overlay",
			props: ["modal"] satisfies PropsOf<typeof Dialog>[],
			note: "Dims the page behind the panel. `modal={false}` on `Dialog` drops it.",
			box: { x: 660, y: 520, w: 60, h: 40 },
			anchor: { x: 690, y: 540 },
			label: "right",
		},
		{
			name: "close button",
			kind: "built-in",
			parent: "DialogContent",
			element: "button",
			className: "ds-dialog-close",
			props: ["hideCloseButton"] satisfies (keyof DialogContentProps)[],
			note: "Corner button labelled Close. `hideCloseButton` on `DialogContent` removes it.",
			box: close,
			label: "right",
		},
		{
			name: "DialogHeader",
			kind: "export",
			parent: "DialogContent",
			optional: true,
			element: "div",
			className: "ds-dialog-header",
			note: "Holds the title and description in a sectioned dialog.",
			box: header,
			label: "right",
			anchor: { x: header.x + header.w, y: 186 },
		},
		{
			name: "DialogTitle",
			kind: "export",
			parent: "DialogHeader",
			required: true,
			element: "h2",
			className: "ds-dialog-title",
			note: "The dialog's heading. It can also sit directly in `DialogContent`.",
			box: title,
			label: "left",
		},
		{
			name: "DialogDescription",
			kind: "export",
			parent: "DialogHeader",
			element: "p",
			className: "ds-dialog-description",
			note: "Supporting line. Omit it only with `aria-describedby={undefined}` on `DialogContent`. It can also sit directly in `DialogContent`.",
			box: description,
			label: "left",
		},
		{
			name: "DialogBody",
			kind: "export",
			parent: "DialogContent",
			optional: true,
			element: "div",
			className: "ds-dialog-body",
			note: "The middle of a sectioned dialog. As a direct child of `DialogContent`, it is the only part that scrolls.",
			box: body,
			label: "left",
		},
		{
			name: "DialogFooter",
			kind: "export",
			parent: "DialogContent",
			element: "div",
			className: "ds-dialog-footer",
			note: "End-aligned, wrapping row for the actions.",
			box: footer,
			label: "right",
		},
		{
			name: "DialogClose",
			kind: "export",
			parent: "DialogFooter",
			element: "button",
			props: ["asChild"] satisfies PropsOf<typeof DialogClose>[],
			note: "Closes the dialog. Wrap your button with `asChild`.",
			box: cancel,
			label: "left",
		},
	],
	references: [
		{
			part: "DialogTrigger",
			attribute: "aria-controls",
			target: "DialogContent",
			phrase: "controlled by",
		},
		{
			part: "DialogContent",
			attribute: "aria-labelledby",
			target: "DialogTitle",
			phrase: "names",
		},
		{
			part: "DialogContent",
			attribute: "aria-describedby",
			target: "DialogDescription",
			phrase: "describes",
		},
	],
});
