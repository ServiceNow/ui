/**
 * Library-agnostic schema walker.
 *
 * Given a JSON Schema (object root), produces an ordered list of "field
 * specs" — one per leaf property. Adapters use this to drive their render
 * loop without each one re-implementing object-property traversal.
 *
 */

import type { JSONSchema7 } from "json-schema";
import type { UIOptions } from "./context";

/** @category Validation Engine */
export type FieldSpec = {
	/** Property name (path key). */
	name: string;
	/** Per-field JSON Schema (the value under `properties[name]`). */
	schema: JSONSchema7;
	/** Whether this field is in the parent's `required` array. */
	required: boolean;
	/** Resolved UI options (looked up from `ui.fields[name]`). */
	ui?: UIOptions;
};

/** @category Validation Engine */
export type UISchema = {
	/** Optional per-field hints, keyed by property name. */
	fields?: Record<string, UIOptions>;
	/**
	 * Optional section/row layout. When present, adapters can render
	 * sections + rows instead of the schema's declaration order.
	 *
	 * @internal `UILayout`'s own shape is suppressed from the public
	 * reference — this is normally populated by `formLayoutToUiSchema`
	 * from the platform's form layout, not written by hand.
	 */
	layout?: UILayout;
};

/**
 * Layout hint: form is laid out as sections; each section is a list of
 * rows; each row is a list of cells (one or more fields per cell).
 * Mirrors the shape returned by the Glide form layout query.
 *
 * @internal Populated by the (internal) `formLayoutToUiSchema` transform —
 * see the note on `UISchema.layout`.
 */
export type UILayout = {
	sections: UISection[];
};

/** @internal Only relevant to {@link UILayout} above. */
export type UISection = {
	sysId: string;
	/** Internal caption (may be empty). */
	caption: string;
	/** Display caption shown to the user. */
	captionDisplay: string;
	rows: UISectionRow[];
};

/** @internal Only relevant to {@link UISection} above. */
export type UISectionRow = UISectionCell[];

/** @internal Only relevant to {@link UISection} above. */
export type UISectionCell = {
	fields: string[];
};

/**
 * The sections with their `ui:hidden` fields taken out. A row whose cells
 * are all left empty is dropped, and so is a section with no rows left.
 * Cells stay, so the remaining fields keep their columns.
 *
 * @internal NowForm renders its section layout with this.
 */
export function visibleSections(
	sections: UISection[],
	fields?: Record<string, UIOptions>,
): UISection[] {
	const shown = (name: string) => fields?.[name]?.["ui:hidden"] !== true;
	return sections
		.map((section) => ({
			...section,
			rows: section.rows
				.map((row) =>
					row.map((cell) => ({ ...cell, fields: cell.fields.filter(shown) })),
				)
				.filter((row) => row.some((cell) => cell.fields.length > 0)),
		}))
		.filter((section) => section.rows.length > 0);
}

/**
 * Flatten a JSON Schema object root into an ordered list of field specs.
 * Returns [] for non-object schemas.
 *
 * @internal This is what NowForm is built on — a typical consumer uses
 * NowForm rather than walking the schema themselves.
 */
export function walkSchema(schema: JSONSchema7, ui?: UISchema): FieldSpec[] {
	if (schema?.type !== "object" || !schema.properties) return [];
	const required = new Set(
		Array.isArray(schema.required) ? schema.required : [],
	);
	const fields = ui?.fields ?? {};
	const out: FieldSpec[] = [];
	for (const name of Object.keys(schema.properties)) {
		const prop = schema.properties[name];
		if (typeof prop !== "object" || prop === null) continue;
		out.push({
			name,
			schema: prop as JSONSchema7,
			required: required.has(name),
			ui: fields[name],
		});
	}
	return out;
}
