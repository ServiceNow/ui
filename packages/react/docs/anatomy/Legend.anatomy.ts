import type React from "react";
import type { Legend, LegendItem } from "../../src/components/unstyled/Legend";
import { defineAnatomy } from "./types";

type PropsOf<T extends React.ElementType> = keyof React.ComponentProps<T>;

const legend = { x: 300, y: 60, w: 400, h: 48 };
const item = (x: number) => ({ x, y: 72, w: 112, h: 24 });
const firstItem = item(316);
const swatch = (box: { x: number; y: number }) => ({
	x: box.x + 6,
	y: box.y + 5,
	w: 14,
	h: 14,
});
const label = (box: { x: number; y: number }) => ({
	x: box.x + 28,
	y: box.y + 8,
	w: 76,
	h: 8,
});
const items = [firstItem, item(444), item(572)];

export default defineAnatomy({
	component: "Legend",
	entry: "@servicenow/ui-react/Legend",
	size: { w: 1000, h: 170 },
	shapes: [
		{ kind: "frame", box: legend },
		...items.flatMap((box) => [
			{ kind: "frame" as const, box, dashed: true },
			{ kind: "button" as const, box: swatch(box), tone: "strong" as const },
			{ kind: "bar" as const, box: label(box) },
		]),
	],
	parts: [
		{
			name: "Legend",
			kind: "export",
			element: "ul",
			className: "ds-legend",
			props: ["orientation"] satisfies PropsOf<typeof Legend>[],
			note: 'The list. A wrapping flex row, or a column with `orientation="vertical"`. Give it an `aria-label` that names what the colors mean.',
			box: legend,
			label: "left",
		},
		{
			name: "LegendItem",
			kind: "export",
			parent: "Legend",
			element: "li",
			className: "ds-legend__item",
			props: ["color"] satisfies PropsOf<typeof LegendItem>[],
			note: "One swatch and its label. It renders the swatch, hidden from assistive technology, in `color`, then `children` as the label.",
			box: firstItem,
			label: "right",
			anchor: { x: items[2].x + items[2].w, y: firstItem.y + 12 },
		},
	],
	references: [],
});
