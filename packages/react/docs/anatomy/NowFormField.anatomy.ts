import type { NowFieldProps } from "../../src/components/unstyled/NowField";
import { defineAnatomy } from "./types";

const group = { x: 320, y: 24, w: 440, h: 232 };
const field = { x: 336, y: 40, w: 408, h: 120 };
const label = { x: 352, y: 54, w: 96, h: 14 };
const marker = { x: 432, y: 54, w: 16, h: 14 };
const control = { x: 352, y: 82, w: 376, h: 64 };
const errors = { x: 336, y: 176, w: 408, h: 64 };
const error = { x: 352, y: 190, w: 376, h: 36 };

export default defineAnatomy({
	component: "NowFormField",
	entry: "@servicenow/ui-react/NowForm",
	size: { w: 1080, h: 280 },
	shapes: [
		{ kind: "frame", box: group, dashed: true },
		{ kind: "frame", box: field, dashed: true },
		{ kind: "bar", box: { x: 352, y: 57, w: 64, h: 8 }, tone: "strong" },
		{ kind: "bar", box: { x: 436, y: 57, w: 8, h: 8 }, tone: "strong" },
		{ kind: "button", box: { x: 352, y: 84, w: 376, h: 60 } },
		{ kind: "frame", box: errors, dashed: true },
		{ kind: "frame", box: error, dashed: true },
		{
			kind: "arrow",
			facing: "up",
			box: { x: 364, y: 201, w: 16, h: 14 },
			tone: "strong",
		},
		{ kind: "bar", box: { x: 390, y: 204, w: 140, h: 8 } },
	],
	parts: [
		{
			name: "field group",
			kind: "region",
			element: "div",
			className: "ds-form__field-group",
			note: "Keeps a field and its errors together, so the gap between fields falls around the pair.",
			box: group,
			label: "left",
			anchor: { x: group.x, y: 32 },
		},
		{
			name: "field",
			component: "FieldWrapper",
			kind: "region",
			parent: "field group",
			element: "div",
			className: "ds-form__field",
			note: "The `FieldWrapper` most widgets render: label, required marker (editable fields only), and control. Boolean and Radio render their own, Radio as a `<fieldset>`. `data-field` holds the field name. A `description`, or the schema's, shows as a tooltip over the field. `Input`, `Textarea`, `Select` and `Typeahead` controls also read it through `aria-describedby`.",
			props: ["description"] satisfies (keyof NowFieldProps)[],
			box: field,
			label: "left",
			anchor: { x: field.x, y: 140 },
		},
		{
			name: "label",
			kind: "region",
			parent: "field",
			element: "label",
			className: "ds-form__label",
			props: ["label"] satisfies (keyof NowFieldProps)[],
			note: "Shows the field's title: `label`, else the schema `title`, else the field name. Its `for` points at the control. A widget that renders its own label, such as Boolean, skips this one, and Radio uses a `<legend>`.",
			box: label,
			label: "left",
			anchor: { x: label.x, y: 61 },
		},
		{
			name: "required marker",
			kind: "region",
			parent: "label",
			element: "span",
			className: "ds-form__required-marker",
			props: ["readOnly"] satisfies (keyof NowFieldProps)[],
			note: "A ` *` inside the label, hidden from assistive technology. It renders only for a required field that can still be edited, so a read-only, disabled or display-mode field drops it.",
			box: marker,
			label: "right",
			anchor: { x: marker.x + marker.w, y: 61 },
		},
		{
			name: "control",
			component: "Input",
			kind: "region",
			parent: "field",
			element: "input",
			className: "ds-input",
			note: "The widget's control. This is the `Input` the string widget renders. It takes its `id`, `aria-invalid` and `aria-describedby` from the field, so the label and the errors both find it.",
			box: control,
			label: "right",
		},
		{
			name: "field errors",
			kind: "region",
			parent: "field group",
			element: "div",
			role: "alert",
			className: "ds-form__field-errors",
			note: "The field's errors. Renders only while it has some. For `Input`, `Textarea`, `Select` and `Typeahead` controls, `aria-describedby` includes its id.",
			box: errors,
			label: "left",
			anchor: { x: errors.x, y: 208 },
		},
		{
			name: "error",
			kind: "region",
			parent: "field errors",
			element: "p",
			className: "ds-form__field-error",
			note: "One paragraph per error message, led by a warning icon.",
			box: error,
			label: "right",
		},
	],
	references: [
		{
			part: "control",
			attribute: "aria-describedby",
			target: "field errors",
			phrase: "describes",
		},
	],
});
