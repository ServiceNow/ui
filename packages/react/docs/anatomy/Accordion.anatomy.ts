import type {
	AccordionMultipleProps,
	AccordionSingleProps,
} from "@radix-ui/react-accordion";
import type React from "react";
import type {
	AccordionContent,
	AccordionItem,
} from "../../src/components/unstyled/Accordion";
import { defineAnatomy } from "./types";

type PropsOf<T extends React.ElementType> = keyof React.ComponentProps<T>;

const root = { x: 332, y: 32, w: 336, h: 256 };
const item = { x: 340, y: 40, w: 320, h: 140 };
const trigger = { x: 340, y: 40, w: 320, h: 40 };
const chevron = { x: 628, y: 50, w: 20, h: 20 };
const content = { x: 340, y: 80, w: 320, h: 100 };

export default defineAnatomy({
	component: "Accordion",
	entry: "@servicenow/ui-react/Accordion",
	size: { w: 1000, h: 320 },
	shapes: [
		{ kind: "frame", box: root, dashed: true },
		{ kind: "panel", box: item },
		{ kind: "bar", box: { x: 356, y: 56, w: 80, h: 8 }, tone: "strong" },
		{ kind: "frame", box: chevron, dashed: true },
		{ kind: "chevron", box: chevron },
		{ kind: "bar", box: { x: 356, y: 98, w: 280, h: 10 } },
		{ kind: "bar", box: { x: 356, y: 118, w: 240, h: 10 } },
		{ kind: "bar", box: { x: 356, y: 138, w: 256, h: 10 } },
		{ kind: "panel", box: { x: 340, y: 192, w: 320, h: 40 } },
		{ kind: "bar", box: { x: 356, y: 208, w: 100, h: 8 }, tone: "strong" },
		{ kind: "panel", box: { x: 340, y: 240, w: 320, h: 40 } },
		{ kind: "bar", box: { x: 356, y: 256, w: 120, h: 8 }, tone: "strong" },
	],
	parts: [
		{
			name: "Accordion",
			kind: "export",
			element: "div",
			className: "ds-accordion",
			props: ["type", "collapsible", "value", "defaultValue"] satisfies (
				| keyof AccordionSingleProps
				| keyof AccordionMultipleProps
			)[],
			note: 'Root. `type` is required: `"single"` keeps one item open, `"multiple"` allows any number. With `type="single"`, an open item closes only if `collapsible` is set. With neither `value` nor `defaultValue`, every item starts closed. `disabled` disables every item. `orientation` switches the arrow keys between up and down (the default) and left and right. A flex column with a gap between the items.',
			box: root,
			label: "left",
			anchor: { x: root.x, y: 220 },
		},
		{
			name: "AccordionItem",
			kind: "export",
			parent: "Accordion",
			required: true,
			element: "div",
			className: "ds-accordion-item",
			props: ["value", "disabled"] satisfies PropsOf<typeof AccordionItem>[],
			note: "One section. Its `value` must be unique, because the accordion tracks open items by it. A disabled item sets `data-disabled`, and arrow keys skip it.",
			box: item,
			label: "right",
			anchor: { x: item.x + item.w, y: 92 },
		},
		{
			name: "AccordionTrigger",
			kind: "export",
			parent: "AccordionItem",
			required: true,
			element: "button",
			className: "ds-accordion-trigger",
			note: 'The heading button. It renders inside an `<h3 class="ds-accordion-header">`. Pass only the heading text as `children`, which it wraps in a `<span>`. `className`, `ref`, and other props go to the `<button>`, not the `<h3>`.',
			box: trigger,
			label: "left",
			anchor: { x: trigger.x, y: 60 },
		},
		{
			name: "chevron",
			kind: "built-in",
			parent: "AccordionTrigger",
			element: "svg",
			className: "ds-accordion-trigger__chevron",
			note: "Down arrow after the text. It rotates when the item is open.",
		},
		{
			name: "AccordionContent",
			kind: "export",
			parent: "AccordionItem",
			required: true,
			element: "div",
			role: "region",
			className: "ds-accordion-content",
			props: ["forceMount"] satisfies PropsOf<typeof AccordionContent>[],
			note: "The panel. A closed panel unmounts its children after the close animation and keeps an empty `<div hidden>`. Props go to this outer `<div>`, not the padded inner one.",
			box: content,
			label: "right",
			anchor: { x: content.x + content.w - 24, y: 140 },
		},
		{
			name: "inner",
			kind: "built-in",
			parent: "AccordionContent",
			element: "div",
			className: "ds-accordion-content__inner",
			note: "Wraps your children and carries the padding.",
		},
	],
	references: [
		{
			part: "AccordionTrigger",
			attribute: "aria-controls",
			target: "AccordionContent",
			phrase: "controlled by",
		},
		{
			part: "AccordionContent",
			attribute: "aria-labelledby",
			target: "AccordionTrigger",
			phrase: "names",
		},
	],
});
