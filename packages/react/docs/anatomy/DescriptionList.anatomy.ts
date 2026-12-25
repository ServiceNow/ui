import type {
	DescriptionListItemProps,
	DescriptionListProps,
} from "../../src/components/unstyled/DescriptionList";
import { defineAnatomy } from "./types";

const list = { x: 340, y: 40, w: 320, h: 152 };
const item = { x: 356, y: 56, w: 288, h: 36 };

export default defineAnatomy({
	component: "DescriptionList",
	entry: "@servicenow/ui-react/DescriptionList",
	size: { w: 1000, h: 232 },
	shapes: [
		{ kind: "panel", box: list },
		{ kind: "frame", box: item },
		{ kind: "bar", box: { x: 372, y: 69, w: 64, h: 10 } },
		{ kind: "bar", box: { x: 468, y: 69, w: 96, h: 10 }, tone: "strong" },
		{ kind: "bar", box: { x: 372, y: 113, w: 48, h: 10 } },
		{ kind: "bar", box: { x: 468, y: 113, w: 140, h: 10 }, tone: "strong" },
		{ kind: "bar", box: { x: 372, y: 157, w: 80, h: 10 } },
		{ kind: "bar", box: { x: 468, y: 157, w: 72, h: 10 }, tone: "strong" },
	],
	parts: [
		{
			name: "DescriptionList",
			kind: "export",
			element: "dl",
			className: "ds-description-list",
			props: ["layout"] satisfies (keyof DescriptionListProps)[],
			note: "The list. `horizontal` lines every label up in one column, as wide as the longest label, up to 40% of the list. `stacked` puts each label above its value.",
			box: list,
			label: "left",
			anchor: { x: list.x, y: 150 },
		},
		{
			name: "DescriptionListItem",
			kind: "export",
			parent: "DescriptionList",
			element: "div",
			className: "ds-description-list__item",
			props: ["label"] satisfies (keyof DescriptionListItemProps)[],
			note: "One pair. Renders `label` in a `<dt>` and `children` in a `<dd>`. An empty value renders as an em dash.",
			box: item,
			label: "right",
		},
	],
	references: [],
});
