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
	COLUMN_TYPES_WITHOUT_WIDGET,
	InternalColumnTypes,
} from "./internal-column-types";
import {
	DEPENDENT_KEYWORD,
	type DependentExtension,
	INTERNAL_TYPE_KEYWORD,
} from "./reference";
import type { ElementData, FieldState, FormLayout } from "./types";

export type { UISchema } from "../walk";

/** Internal types that should render as `<textarea>`. */
const MULTILINE_TYPES = new Set<string>([
	InternalColumnTypes.Journal,
	InternalColumnTypes.JournalInput,
	InternalColumnTypes.JournalList,
	InternalColumnTypes.Html,
	InternalColumnTypes.Script,
	InternalColumnTypes.ScriptPlain,
	InternalColumnTypes.Xml,
]);

function isReferenceElement(el: ElementData): boolean {
	return (
		typeof el.reference === "string" &&
		el.reference.length > 0 &&
		(el.dictionary.internalType === InternalColumnTypes.Reference ||
			el.dictionary.type === InternalColumnTypes.Reference)
	);
}

function internalTypeOf(el: ElementData): string {
	return (el.dictionary.internalType || el.dictionary.type || "").toLowerCase();
}

function hasChoices(el: ElementData): boolean {
	return Array.isArray(el.choices) && el.choices.length > 0;
}

function isChoiceElement(el: ElementData): boolean {
	return (
		Array.isArray(el.choices) ||
		el.dictionary.type === InternalColumnTypes.Choice
	);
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
	if (hasChoices(el) || (dependency && isChoiceElement(el))) {
		return {
			...base,
			type: "string",
			oneOf: (el.choices ?? []).map((c) => ({
				const: c.value,
				title: c.displayValue,
			})),
		} as JSONSchema7;
	}

	const t = internalTypeOf(el);
	const maxLength = el.maxLength ?? dict.maxLength;

	switch (t) {
		case InternalColumnTypes.Boolean:
			return { ...base, type: "boolean" };
		case InternalColumnTypes.Integer:
			// The server caps out-of-range values without an error.
			return {
				...base,
				type: "integer",
				minimum: -2147483648,
				maximum: 2147483647,
			};
		case InternalColumnTypes.LongInt:
			return { ...base, type: "integer" };
		case InternalColumnTypes.Decimal:
		case InternalColumnTypes.Float:
			return { ...base, type: "number" };
		case InternalColumnTypes.GlideDate:
			return { ...base, type: "string", format: "date" };
		case InternalColumnTypes.GlideDateTime:
		case InternalColumnTypes.DateTime:
			return { ...base, type: "string", format: "date-time" };
		case InternalColumnTypes.GlideTime:
			// A bare time of day (`01:30:00`), not a date-time.
			return { ...base, type: "string", format: "time" };
		case InternalColumnTypes.Url:
			return {
				...base,
				type: "string",
				format: "uri",
				...(maxLength ? { maxLength } : {}),
			};
		case InternalColumnTypes.Email:
			return {
				...base,
				type: "string",
				format: "email",
				...(maxLength ? { maxLength } : {}),
			};
		case InternalColumnTypes.Journal:
		case InternalColumnTypes.JournalInput:
		case InternalColumnTypes.JournalList:
		case InternalColumnTypes.Html:
		case InternalColumnTypes.Script:
		case InternalColumnTypes.ScriptPlain:
		case InternalColumnTypes.Xml:
		case InternalColumnTypes.Password:
		case InternalColumnTypes.Password2:
			return { ...base, type: "string", ...(maxLength ? { maxLength } : {}) };
		default:
			return { ...base, type: "string", ...(maxLength ? { maxLength } : {}) };
	}
}

function storedSecretFields(layout: FormLayout): Set<string> {
	const secretFields = new Set(
		(layout.elementsData ?? [])
			.filter((el) => internalTypeOf(el) === InternalColumnTypes.Password2)
			.map((el) => el.name),
	);
	return new Set(
		(layout.recordValues ?? [])
			.filter((rv) => secretFields.has(rv.name) && !!rv.value)
			.map((rv) => rv.name),
	);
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
 * `canWrite` (the field's write ACL for this record) is false, and always
 * when it is a `user_image`, `glide_list`, `document_id`, `conditions`,
 * `table_name`, `glide_duration`, `currency` or `price` field, which have no
 * editing widget. A `password2` field that already stores a secret is not
 * required, because it loads empty and an empty field keeps the secret.
 *
 * @internal {@link loadGlideForm} already does this — only useful when
 * hand-rolling your own loader against a raw `FormLayout`.
 */
export function formLayoutToJsonSchema(layout: FormLayout): JSONSchema7 {
	const properties: Record<string, JSONSchema7> = {};
	const required: string[] = [];
	const states = fieldStateMap(layout);
	const storedSecrets = storedSecretFields(layout);

	for (const el of layout.elementsData ?? []) {
		const state = states.get(el.name);
		const mandatory = state?.mandatory ?? el.dictionary.isMandatory;
		// `canWrite` is the field's write ACL evaluated against this record. A
		// field the user can't write must render read-only even when nothing
		// else sets it (e.g. a closed incident for a non-admin user).
		const readOnly =
			(state?.readonly ?? false) ||
			!!el.dictionary.sys_readonly ||
			el.dictionary.canWrite === false ||
			internalTypeOf(el) === InternalColumnTypes.UserImage ||
			COLUMN_TYPES_WITHOUT_WIDGET.has(internalTypeOf(el));
		properties[el.name] = elementToProperty(el, readOnly);
		if (mandatory && !readOnly && !storedSecrets.has(el.name)) {
			required.push(el.name);
		}
	}

	return {
		type: "object",
		properties,
		...(required.length ? { required } : {}),
	};
}

/**
 * Build a UI Schema from the GraphQL formLayout response. Sets per-field
 * widget hints (textarea/password) and populates `ui.layout.sections`
 * from `sectionLayout`.
 *
 * @internal {@link loadGlideForm} already does this — only useful when
 * hand-rolling your own loader against a raw `FormLayout`.
 */
export function formLayoutToUiSchema(layout: FormLayout): UISchema {
	const fields: Record<string, UIOptions> = {};

	for (const el of layout.elementsData ?? []) {
		const ui: UIOptions = {};
		const t = internalTypeOf(el);

		if (MULTILINE_TYPES.has(t)) {
			ui["ui:widget"] = "textarea";
			const rows = el.defaultRows ?? 4;
			ui["ui:options"] = { rows };
		}
		if (
			t === InternalColumnTypes.Password ||
			t === InternalColumnTypes.Password2
		) {
			ui["ui:widget"] = "password";
		}
		if (t === InternalColumnTypes.Radio && hasChoices(el)) {
			ui["ui:widget"] = "radio";
		}

		if (Object.keys(ui).length > 0) fields[el.name] = ui;
	}

	return {
		fields,
		layout: {
			sections: (layout.sectionLayout ?? []).map((s) => ({
				sysId: s.sysId,
				caption: s.caption,
				captionDisplay: s.captionDisplay,
				rows: s.rows ?? [],
			})),
		},
	};
}
