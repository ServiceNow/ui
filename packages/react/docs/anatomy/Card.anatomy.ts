import type React from "react";
import type { Card } from "../../src/components/unstyled/Card";
import { defineAnatomy } from "./types";

type PropsOf<T extends React.ElementType> = keyof React.ComponentProps<T>;

const card = { x: 340, y: 40, w: 320, h: 270 };
const header = { x: 356, y: 56, w: 288, h: 44 };
const title = { x: 372, y: 70, w: 120, h: 14 };
const subtitle = { x: 500, y: 72, w: 128, h: 10 };
const body = { x: 356, y: 114, w: 288, h: 100 };
const footer = { x: 356, y: 228, w: 288, h: 66 };

export default defineAnatomy({
	component: "Card",
	entry: "@servicenow/ui-react/Card",
	size: { w: 1000, h: 350 },
	shapes: [
		{ kind: "panel", box: card },
		{ kind: "frame", box: header },
		{ kind: "bar", box: title, tone: "strong" },
		{ kind: "bar", box: subtitle },
		{ kind: "frame", box: body },
		{ kind: "bar", box: { x: 372, y: 130, w: 256, h: 10 } },
		{ kind: "bar", box: { x: 372, y: 150, w: 220, h: 10 } },
		{ kind: "bar", box: { x: 372, y: 170, w: 240, h: 10 } },
		{ kind: "frame", box: footer },
		{ kind: "button", box: { x: 372, y: 246, w: 76, h: 30 } },
		{ kind: "button", box: { x: 548, y: 246, w: 80, h: 30 }, tone: "strong" },
	],
	parts: [
		{
			name: "Card",
			kind: "export",
			element: "div",
			className: "ds-card",
			props: ["raised", "interactive"] satisfies PropsOf<typeof Card>[],
			note: "The container. A flex column with `overflow: hidden`. `raised` adds `ds-card--raised` for a larger shadow. `interactive` adds `ds-card--interactive` for a pointer, a hover shadow, and a focus ring. It is styling only.",
			box: card,
			label: "left",
			anchor: { x: card.x, y: 196 },
		},
		{
			name: "CardHeader",
			kind: "export",
			parent: "Card",
			optional: true,
			element: "div",
			className: "ds-card__header",
			note: "Flex row for the title and subtitle.",
			box: header,
			label: "right",
			anchor: { x: header.x + header.w, y: 94 },
		},
		{
			name: "CardTitle",
			kind: "export",
			parent: "CardHeader",
			optional: true,
			element: "h3",
			className: "ds-card__title",
			note: "Always an `<h3>`. If that breaks the page's heading order, put your own `Heading` inside `CardHeader` instead.",
			box: title,
			label: "left",
		},
		{
			name: "CardSubtitle",
			kind: "export",
			parent: "CardHeader",
			optional: true,
			element: "p",
			className: "ds-card__subtitle",
			note: "Secondary line. In `CardHeader` it sits to the right of the title, at the end of the row.",
			box: subtitle,
			label: "right",
		},
		{
			name: "CardBody",
			kind: "export",
			parent: "Card",
			optional: true,
			element: "div",
			className: "ds-card__body",
			note: "Main content.",
			box: body,
			label: "right",
		},
		{
			name: "CardFooter",
			kind: "export",
			parent: "Card",
			optional: true,
			element: "div",
			className: "ds-card__footer",
			note: "Flex row, aligned to the end and wrapping. Holds metadata and actions.",
			box: footer,
			label: "right",
		},
	],
	references: [],
});
