/**
 * GraphQL `formLayout` response → JSON Schema + UI Schema.
 *
 * One traversal of `elementsData` produces both the JSON Schema (types,
 * required, x-snc-reference for refs) and the UI Schema (widget hints +
 * section layout copied from `sectionLayout`).
 */

import type { JSONSchema7 } from "json-schema";
import type { UIOptions } from "../context";
import type { UISchema } from "../walk";
import {
	DEPENDENT_KEYWORD,
	type DependentExtension,
	INTERNAL_TYPE_KEYWORD,
} from "./reference";
import type { ElementData, FieldState, FormLayout } from "./types";

export type { UISchema } from "../walk";

/** Internal types that should render as `<textarea>`. */
const MULTILINE_TYPES = new Set([
	"journal",
	"journal_input",
	"journal_list",
	"html",
	"script",
	"script_plain",
	"xml",
]);

function isReferenceElement(el: ElementData): boolean {
	return (
		typeof el.reference === "string" &&
		el.reference.length > 0 &&
		(el.dictionary.internalType === "reference" ||
			el.dictionary.type === "reference")
	);
}

function hasChoices(el: ElementData): boolean {
	return Array.isArray(el.choices) && el.choices.length > 0;
}

/**
 * The dependency extension for a dependent choice / reference field, or null.
 * A reference field's controlling field comes from `dependentOnField`; a
 * choice field's from the dictionary's `dependentField` (with the choice
 * source table from `dependentTable`).
 */
function dependentExtension(el: ElementData): DependentExtension | null {
	const field = el.dependentOnField || el.dictionary.dependentField;
	if (!field) return null;
	const table = el.dictionary.dependentTable;
	return table ? { field, table } : { field };
}

function elementToProperty(el: ElementData, readOnly: boolean): JSONSchema7 {
	const dict = el.dictionary;
	const base: JSONSchema7 = { title: dict.label || dict.name };
	if (dict.fieldHint) (base as any).description = dict.fieldHint;
	if (readOnly) (base as any).readOnly = true;

	// Carry the dictionary internal type so data-type validators can be matched
	// to the field at validation time (see dataTypeRules).
	const internalType = dict.internalType || dict.type;
	if (internalType) (base as any)[INTERNAL_TYPE_KEYWORD] = internalType;

	// Dependent choice / reference fields: surface the controlling field so the
	// UI can refresh this field's options when that field's value changes.
	const dependency = dependentExtension(el);
	if (dependency) (base as any)[DEPENDENT_KEYWORD] = dependency;

	// Reference fields tagged with our extension keyword so the reference
	// widget picks them up via tester match.
	if (isReferenceElement(el)) {
		return {
			...base,
			type: "string",
			["x-snc-reference" as any]: {
				table: el.reference,
				displayField: el.referenceKey ?? "name",
			},
		} as JSONSchema7;
	}

	// Choice fields get a oneOf — the select / radio widgets read this.
	if (hasChoices(el)) {
		return {
			...base,
			type: "string",
			oneOf: el.choices?.map((c) => ({
				const: c.value,
				title: c.displayValue,
			})),
		} as JSONSchema7;
	}

	const t = (dict.internalType || dict.type || "").toLowerCase();
	const maxLength = el.maxLength ?? dict.maxLength;

	switch (t) {
		case "boolean":
			return { ...base, type: "boolean" };
		case "integer":
			// The server caps out-of-range values without an error.
			return {
				...base,
				type: "integer",
				minimum: -2147483648,
				maximum: 2147483647,
			};
		case "longint":
			return { ...base, type: "integer" };
		case "decimal":
		case "float":
		case "price":
		case "currency":
			return { ...base, type: "number" };
		case "glide_date":
			return { ...base, type: "string", format: "date" };
		case "glide_date_time":
		case "datetime":
			return { ...base, type: "string", format: "date-time" };
		case "glide_time":
			// A bare time of day (`01:30:00`), not a date-time.
			return { ...base, type: "string", format: "time" };
		case "url":
			return {
				...base,
				type: "string",
				format: "uri",
				...(maxLength ? { maxLength } : {}),
			};
		case "email":
			return {
				...base,
				type: "string",
				format: "email",
				...(maxLength ? { maxLength } : {}),
			};
		case "journal":
		case "journal_input":
		case "journal_list":
		case "html":
		case "script":
		case "script_plain":
		case "xml":
		case "password":
		case "password2":
			return { ...base, type: "string", ...(maxLength ? { maxLength } : {}) };
		default:
			return { ...base, type: "string", ...(maxLength ? { maxLength } : {}) };
	}
}

/** Index `fieldStates` by field name for O(1) lookup during the traversal. */
function fieldStateMap(layout: FormLayout): Map<string, FieldState> {
	const map = new Map<string, FieldState>();
	for (const s of layout.fieldStates ?? []) {
		if (s?.name) map.set(s.name, s);
	}
	return map;
}

/**
 * Names of the fields whose state is `hidden`, such as by a UI policy on load.
 *
 * @internal
 */
export function hiddenFieldNames(layout: FormLayout): Set<string> {
	const hidden = new Set<string>();
	for (const s of layout.fieldStates ?? []) {
		if (s?.name && s.hidden) hidden.add(s.name);
	}
	return hidden;
}

/** The layout's elements, without the ones whose state is `hidden`. */
function visibleElements(
	layout: FormLayout,
	hidden: Set<string>,
): ElementData[] {
	return (layout.elementsData ?? []).filter((el) => !hidden.has(el.name));
}

/** Effective mandatory and read-only state of one element. */
function elementState(
	el: ElementData,
	state: FieldState | undefined,
): { mandatory: boolean; readOnly: boolean } {
	// `canWrite` is the field's write ACL evaluated against this record. A
	// field the user can't write must render read-only even when nothing
	// else sets it (e.g. a closed incident for a non-admin user).
	const readOnly =
		(state?.readonly ?? false) ||
		!!el.dictionary.sys_readonly ||
		el.dictionary.canWrite === false;
	return {
		mandatory: state?.mandatory ?? el.dictionary.isMandatory,
		readOnly,
	};
}

/** Widget hints for one element, or `undefined` when it needs none. */
function elementUiOptions(el: ElementData): UIOptions | undefined {
	const t = (
		el.dictionary.internalType ||
		el.dictionary.type ||
		""
	).toLowerCase();
	if (MULTILINE_TYPES.has(t)) {
		return {
			"ui:widget": "textarea",
			"ui:options": { rows: el.defaultRows ?? 4 },
		};
	}
	if (t === "password" || t === "password2") return { "ui:widget": "password" };
	return undefined;
}

/**
 * Build a JSON Schema from the GraphQL formLayout response. One property
 * per element; mandatory writable elements go into `required`.
 *
 * Mandatory / read-only state is taken from the per-field `fieldStates`
 * (the platform's *effective* state, which honors UI policy, data policy,
 * and form-level mandatory overrides), falling back to the static
 * `dictionary` attributes when an element has no field state. A field made
 * mandatory by a UI policy reports `dictionary.isMandatory: false`, so
 * without this it would never enter `required` and the form would show no
 * required indicator. A field is also read-only when its dictionary
 * `canWrite` (the field's write ACL for this record) is false. A field whose
 * state is `hidden` is left out.
 *
 * @internal {@link loadGlideForm} already does this — only useful when
 * hand-rolling your own loader against a raw `FormLayout`.
 */
export function formLayoutToJsonSchema(layout: FormLayout): JSONSchema7 {
	const states = fieldStateMap(layout);
	const elements = visibleElements(layout, hiddenFieldNames(layout)).map(
		(el) => ({
			el,
			...elementState(el, states.get(el.name)),
		}),
	);
	const properties = Object.fromEntries(
		elements.map(({ el, readOnly }) => [
			el.name,
			elementToProperty(el, readOnly),
		]),
	);
	const required = elements
		.filter(({ mandatory, readOnly }) => mandatory && !readOnly)
		.map(({ el }) => el.name);

	return {
		type: "object",
		properties,
		...(required.length ? { required } : {}),
	};
}

/**
 * Build a UI Schema from the GraphQL formLayout response. Sets per-field
 * widget hints (textarea/password) and populates `ui.layout.sections`
 * from `sectionLayout`, without the fields whose state is `hidden`.
 *
 * @internal {@link loadGlideForm} already does this — only useful when
 * hand-rolling your own loader against a raw `FormLayout`.
 */
export function formLayoutToUiSchema(layout: FormLayout): UISchema {
	const hidden = hiddenFieldNames(layout);
	const fields = Object.fromEntries(
		visibleElements(layout, hidden).flatMap((el) => {
			const ui = elementUiOptions(el);
			return ui ? [[el.name, ui] as const] : [];
		}),
	);

	return {
		fields,
		layout: {
			sections: (layout.sectionLayout ?? []).map((s) => ({
				sysId: s.sysId,
				caption: s.caption,
				captionDisplay: s.captionDisplay,
				rows: (s.rows ?? []).map((row) =>
					row.map((cell) => ({
						...cell,
						fields: cell.fields.filter((name) => !hidden.has(name)),
					})),
				),
			})),
		},
	};
}
