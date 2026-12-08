import type React from "react";
import type {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogTrigger,
} from "../../src/components/unstyled/AlertDialog";
import { defineAnatomy } from "./types";

type PropsOf<T extends React.ElementType> = keyof React.ComponentProps<T>;

const trigger = { x: 264, y: 52, w: 96, h: 28 };
const page = { x: 240, y: 28, w: 480, h: 544 };
const panel = { x: 300, y: 104, w: 360, h: 404 };
const header = { x: 316, y: 120, w: 292, h: 80 };
const title = { x: 332, y: 136, w: 150, h: 14 };
const description = { x: 332, y: 162, w: 240, h: 26 };
const body = { x: 316, y: 212, w: 328, h: 214 };
const footer = { x: 316, y: 438, w: 328, h: 56 };
const cancel = { x: 440, y: 450, w: 90, h: 32 };
const action = { x: 540, y: 450, w: 90, h: 32 };

export default defineAnatomy({
	component: "AlertDialog",
	entry: "@servicenow/ui-react/AlertDialog",
	size: { w: 1000, h: 600 },
	shapes: [
		{ kind: "page", box: page },
		{ kind: "button", box: trigger },
		{ kind: "bar", box: { x: 280, y: 62, w: 64, h: 8 }, tone: "strong" },
		{ kind: "overlay", box: page, dashed: true },
		{ kind: "panel", box: panel },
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
		{ kind: "bar", box: { x: 462, y: 462, w: 46, h: 8 } },
		{ kind: "button", box: action, tone: "strong" },
	],
	parts: [
		{
			name: "AlertDialog",
			kind: "export",
			props: ["open", "defaultOpen", "onOpenChange"] satisfies PropsOf<
				typeof AlertDialog
			>[],
			note: "Root. Renders no element. Always modal.",
		},
		{
			name: "AlertDialogTrigger",
			kind: "export",
			parent: "AlertDialog",
			optional: true,
			element: "button",
			props: ["asChild"] satisfies PropsOf<typeof AlertDialogTrigger>[],
			note: "Opens the dialog. Leave it out when you control `open`. Use `asChild` to keep your own button.",
			box: trigger,
			label: "left",
		},
		{
			name: "AlertDialogContent",
			kind: "export",
			parent: "AlertDialog",
			element: "div",
			role: "alertdialog",
			className: "ds-dialog-content",
			note: "The panel. Portals to `<body>`. Has no close button, and a click on the overlay does not close it. Escape still does.",
			box: panel,
			label: "right",
		},
		{
			name: "overlay",
			kind: "built-in",
			parent: "AlertDialogContent",
			beside: true,
			element: "div",
			className: "ds-overlay",
			note: "Dims the page behind the panel.",
		},
		{
			name: "AlertDialogHeader",
			kind: "export",
			parent: "AlertDialogContent",
			optional: true,
			element: "div",
			className: "ds-dialog-header",
			note: "Holds the title and description in a sectioned dialog.",
			box: header,
			label: "right",
			anchor: { x: header.x + header.w, y: 186 },
		},
		{
			name: "AlertDialogTitle",
			kind: "export",
			parent: "AlertDialogHeader",
			required: true,
			element: "h2",
			className: "ds-dialog-title",
			note: "The dialog's heading. Without it, the dialog has no accessible name. It can also sit directly in `AlertDialogContent`.",
			box: title,
			label: "left",
		},
		{
			name: "AlertDialogDescription",
			kind: "export",
			parent: "AlertDialogHeader",
			required: true,
			element: "p",
			className: "ds-dialog-description",
			note: "The consequence, in plain words. Radix logs a warning without it, and `aria-describedby={undefined}` does not silence it. It can also sit directly in `AlertDialogContent`.",
			box: description,
			label: "left",
		},
		{
			name: "AlertDialogBody",
			kind: "export",
			parent: "AlertDialogContent",
			optional: true,
			element: "div",
			className: "ds-dialog-body",
			note: "The middle of a sectioned dialog. As a direct child of `AlertDialogContent`, it is the only part that scrolls.",
			box: body,
			label: "left",
		},
		{
			name: "AlertDialogFooter",
			kind: "export",
			parent: "AlertDialogContent",
			element: "div",
			className: "ds-dialog-footer",
			note: "End-aligned, wrapping row for the actions.",
			box: footer,
			label: "right",
			anchor: { x: footer.x + footer.w, y: footer.y + 6 },
		},
		{
			name: "AlertDialogCancel",
			kind: "export",
			parent: "AlertDialogFooter",
			element: "button",
			props: ["asChild"] satisfies PropsOf<typeof AlertDialogCancel>[],
			note: "Dismisses and closes. Receives initial focus when rendered. Wrap your button with `asChild`.",
			box: cancel,
			label: "left",
		},
		{
			name: "AlertDialogAction",
			kind: "export",
			parent: "AlertDialogFooter",
			element: "button",
			props: ["asChild"] satisfies PropsOf<typeof AlertDialogAction>[],
			note: "Confirms and closes. Wrap your button with `asChild`.",
			box: action,
			label: "right",
			anchor: { x: action.x + action.w, y: action.y + 31 },
		},
	],
	references: [
		{
			part: "AlertDialogTrigger",
			attribute: "aria-controls",
			target: "AlertDialogContent",
			phrase: "controlled by",
		},
		{
			part: "AlertDialogContent",
			attribute: "aria-labelledby",
			target: "AlertDialogTitle",
			phrase: "names",
		},
		{
			part: "AlertDialogContent",
			attribute: "aria-describedby",
			target: "AlertDialogDescription",
			phrase: "describes",
		},
	],
});
