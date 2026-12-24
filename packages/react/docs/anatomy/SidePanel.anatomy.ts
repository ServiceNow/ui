import type React from "react";
import type { SidePanelEmpty } from "../../src/components/unstyled/SidePanel";
import { defineAnatomy } from "./types";

type PropsOf<T extends React.ElementType> = keyof React.ComponentProps<T>;

const page = { x: 240, y: 30, w: 520, h: 440 };
const panel = { x: 440, y: 30, w: 320, h: 440 };
const header = { x: 456, y: 46, w: 288, h: 48 };
const title = { x: 472, y: 63, w: 140, h: 14 };
const close = { x: 704, y: 56, w: 28, h: 28 };
const body = { x: 456, y: 108, w: 288, h: 150 };
const empty = { x: 456, y: 278, w: 288, h: 176 };

export default defineAnatomy({
	component: "SidePanel",
	entry: "@servicenow/ui-react/SidePanel",
	size: { w: 1000, h: 500 },
	shapes: [
		{ kind: "page", box: page },
		{ kind: "button", box: { x: 264, y: 100, w: 70, h: 34 } },
		{ kind: "button", box: { x: 346, y: 100, w: 70, h: 34 }, tone: "strong" },
		{ kind: "button", box: { x: 264, y: 146, w: 70, h: 34 } },
		{ kind: "button", box: { x: 346, y: 146, w: 70, h: 34 } },
		{ kind: "panel", box: panel },
		{ kind: "frame", box: header },
		{ kind: "bar", box: title, tone: "strong" },
		{ kind: "icon", box: close },
		{ kind: "frame", box: body },
		{ kind: "bar", box: { x: 472, y: 130, w: 240, h: 10 } },
		{ kind: "bar", box: { x: 472, y: 152, w: 200, h: 10 } },
		{ kind: "bar", box: { x: 472, y: 174, w: 224, h: 10 } },
		{ kind: "frame", box: empty, dashed: true },
		{ kind: "button", box: { x: 578, y: 306, w: 44, h: 44 } },
		{ kind: "bar", box: { x: 520, y: 368, w: 160, h: 12 }, tone: "strong" },
		{ kind: "bar", box: { x: 536, y: 392, w: 128, h: 10 } },
	],
	parts: [
		{
			name: "SidePanel",
			kind: "export",
			element: "aside",
			className: "ds-side-panel",
			note: "The pane, a complementary landmark. Name it with `aria-label` or `aria-labelledby`. Put it in a flex row after the main content.",
			box: panel,
			label: "left",
			anchor: { x: panel.x, y: 250 },
		},
		{
			name: "SidePanelHeader",
			kind: "export",
			parent: "SidePanel",
			optional: true,
			element: "div",
			className: "ds-side-panel__header",
			note: "Flex row for the title and close button. It stays in place while the body scrolls.",
			box: header,
			label: "right",
			anchor: { x: header.x + header.w, y: 48 },
		},
		{
			name: "SidePanelTitle",
			kind: "export",
			parent: "SidePanelHeader",
			optional: true,
			element: "h2",
			className: "ds-side-panel__title",
			note: "Always an `<h2>`. If that breaks the page's heading order, put your own `Heading` inside `SidePanelHeader` instead.",
			box: title,
			label: "left",
		},
		{
			name: "SidePanelClose",
			kind: "export",
			parent: "SidePanelHeader",
			optional: true,
			element: "button",
			className: "ds-side-panel__close",
			note: 'Icon button labelled "Close". It does not close anything by itself, so set `onClick`.',
			box: close,
			label: "right",
		},
		{
			name: "SidePanelBody",
			kind: "export",
			parent: "SidePanel",
			optional: true,
			element: "div",
			className: "ds-side-panel__body",
			note: "Main content. It scrolls when the panel has a bounded height.",
			box: body,
			label: "right",
		},
		{
			name: "SidePanelEmpty",
			kind: "export",
			parent: "SidePanel",
			optional: true,
			element: "div",
			className: "ds-side-panel__empty",
			props: ["icon", "title"] satisfies PropsOf<typeof SidePanelEmpty>[],
			note: "The state when nothing is selected. Render it in place of the header and body.",
			box: empty,
			label: "right",
		},
	],
	references: [],
});
