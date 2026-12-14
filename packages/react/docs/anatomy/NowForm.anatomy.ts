import type { NowFieldProps } from "../../src/components/unstyled/NowField";
import type {
	NowFormSchemaProps,
	NowFormTableProps,
} from "../../src/components/unstyled/NowForm";
import { defineAnatomy } from "./types";

type FormProp = keyof NowFormTableProps | keyof NowFormSchemaProps;

const form = { x: 300, y: 28, w: 400, h: 412 };
const messages = { x: 320, y: 48, w: 360, h: 44 };
const section = { x: 320, y: 108, w: 360, h: 236 };
const row = { x: 332, y: 140, w: 336, h: 100 };
const cell = { x: 340, y: 148, w: 156, h: 84 };
const secondCell = { x: 504, y: 148, w: 156, h: 84 };
const group = { x: 348, y: 156, w: 140, h: 68 };
const actionBar = { x: 320, y: 364, w: 360, h: 56 };

export default defineAnatomy({
	component: "NowForm",
	entry: "@servicenow/ui-react/NowForm",
	size: { w: 1000, h: 468 },
	shapes: [
		{ kind: "panel", box: form },
		{ kind: "frame", box: messages, dashed: true },
		{ kind: "button", box: { x: 328, y: 56, w: 344, h: 28 } },
		{ kind: "bar", box: { x: 344, y: 66, w: 160, h: 8 }, tone: "strong" },
		{ kind: "frame", box: section, dashed: true },
		{ kind: "bar", box: { x: 336, y: 120, w: 72, h: 10 }, tone: "strong" },
		{ kind: "frame", box: row, dashed: true },
		{ kind: "frame", box: cell, dashed: true },
		{ kind: "frame", box: secondCell, dashed: true },
		{ kind: "frame", box: group, dashed: true },
		{ kind: "bar", box: { x: 358, y: 166, w: 56, h: 8 }, tone: "strong" },
		{ kind: "button", box: { x: 358, y: 182, w: 120, h: 32 } },
		{ kind: "bar", box: { x: 514, y: 166, w: 56, h: 8 }, tone: "strong" },
		{ kind: "button", box: { x: 514, y: 182, w: 136, h: 32 } },
		{ kind: "frame", box: { x: 332, y: 252, w: 336, h: 84 }, dashed: true },
		{ kind: "frame", box: { x: 340, y: 260, w: 320, h: 68 }, dashed: true },
		{ kind: "bar", box: { x: 358, y: 270, w: 72, h: 8 }, tone: "strong" },
		{ kind: "button", box: { x: 358, y: 286, w: 284, h: 32 } },
		{ kind: "frame", box: actionBar, dashed: true },
		{ kind: "button", box: { x: 484, y: 376, w: 84, h: 32 } },
		{ kind: "bar", box: { x: 502, y: 388, w: 48, h: 8 } },
		{ kind: "button", box: { x: 576, y: 376, w: 88, h: 32 }, tone: "strong" },
	],
	parts: [
		{
			name: "NowForm",
			kind: "export",
			element: "form",
			className: "ds-form",
			props: ["table", "schema", "mode"] satisfies FormProp[],
			note: "Root. `table` loads a Glide record (table mode); `schema` renders your data (schema mode). It also portals toast messages and the confirm dialog to `<body>`. In table mode, a Loading or error notification replaces the `<form>` until the record loads, and a not-found notification replaces it when the `sysId` has no record the user can read.",
			matchByClass: true,
			box: form,
			label: "right",
			anchor: { x: form.x + form.w, y: 44 },
		},
		{
			name: "NowField",
			kind: "companion",
			entry: "@servicenow/ui-react/NowField",
			parent: "NowForm",
			optional: true,
			props: [
				"name",
				"label",
				"widget",
				"readOnly",
				"render",
			] satisfies (keyof NowFieldProps)[],
			note: "A marker that renders nothing. The form layers its props over the schema field with the same `name`. Only direct children count, not markers inside a fragment. With `selective`, the markers are the whole field list, in markup order. `render` replaces the widget, and no `FieldWrapper` renders.",
		},
		{
			name: "messages",
			component: "FormMessages",
			kind: "region",
			parent: "NowForm",
			element: "div",
			className: "ds-form__messages",
			props: ["messageOptions"] satisfies FormProp[],
			note: "Form-level messages routed to `top`, as notification cards. A second region below the fields takes `bottom`. Each renders only while it has messages. `messageOptions` routes each bucket.",
			box: messages,
			label: "left",
		},
		{
			name: "section",
			kind: "region",
			parent: "NowForm",
			element: "fieldset",
			className: "ds-form__section",
			props: ["ui", "selective", "view"] satisfies FormProp[],
			note: "One per section in `ui.layout.sections`. A captioned section gets a `<legend>`, and two or more captioned sections render as `Tabs` instead. `selective` ignores the layout. `view` picks the layout in table mode. Without a layout, or with `selective`, field groups sit directly in the `<form>`, one per line.",
			box: section,
			label: "left",
			anchor: { x: section.x, y: 124 },
		},
		{
			name: "row",
			kind: "region",
			parent: "section",
			element: "div",
			className: "ds-form__row",
			note: "A CSS grid with one equal column per cell.",
		},
		{
			name: "cell",
			kind: "region",
			parent: "row",
			element: "div",
			className: "ds-form__cell",
			note: "Holds the fields of one layout cell, stacked.",
		},
		{
			name: "field group",
			kind: "region",
			parent: "cell",
			element: "div",
			className: "ds-form__field-group",
			note: "See A field below.",
			box: group,
			label: "left",
			anchor: { x: group.x, y: 190 },
		},
		{
			name: "action bar",
			component: "NowFormActions",
			kind: "region",
			parent: "NowForm",
			element: "div",
			className: "ds-form__actions",
			props: ["actions", "mode"] satisfies FormProp[],
			note: "A `NowFormActions` bar the form renders for you, with an `actionbar` message region after the buttons. `actions.hideActions` drops it, so you can render `<NowFormActions />` elsewhere, such as a header. `display` mode shows no actions, and `readonly` mode drops Save and Delete. Renders nothing when no action is visible.",
			box: actionBar,
			label: "right",
		},
	],
	references: [],
});
